'use client';

import { createContext, useContext, useEffect, useState, useRef, ReactNode } from 'react';
import { User, onIdTokenChanged, signInWithEmailAndPassword, signOut, updatePassword, setPersistence, browserSessionPersistence } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { ADMIN_IDLE_MS, isIdleExpired } from '@/lib/admin-idle';

const activityKey = (uid: string) => 'atelier:last-activity:' + uid;
function readActivity(uid: string): number {
  try { return Number(sessionStorage.getItem(activityKey(uid))); } catch { return 0; }
}
function writeActivity(uid: string, value: number) {
  sessionStorage.setItem(activityKey(uid), String(value));
}


interface AuthContextType {
  user: User | null;
  loading: boolean;
  isDemoMode: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function isAdministrator(user: User): Promise<boolean> {
  return (await user.getIdTokenResult()).claims.admin === true;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const signingIn = useRef(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth?.app) {
      setLoading(false);
      return;
    }
    let active = true;
    let revision = 0;
    const unsubscribe = onIdTokenChanged(auth, async (candidate) => {
      const current = ++revision;
      setUser(null);
      setLoading(true);
      try {
        const permitted = candidate && await isAdministrator(candidate);
        if (permitted && candidate && signingIn.current) writeActivity(candidate.uid, Date.now());
        if (permitted && candidate && isIdleExpired(readActivity(candidate.uid), Date.now())) {
          if (active && current === revision) {
            setUser(null);
            await signOut(auth);
          }
          return;
        }
        if (active && current === revision) setUser(permitted ? candidate : null);
      } catch {
        if (active && current === revision) setUser(null);
      } finally {
        if (active && current === revision) setLoading(false);
      }
    }, () => {
      revision++;
      if (active) {
        setUser(null);
        setLoading(false);
      }
    });
    return () => { active = false; unsubscribe(); };
  }, []);

  const uid = user?.uid;
  useEffect(() => {
    if (!uid) return;
    let timer: ReturnType<typeof setTimeout>;
    let expired = false;
    const expire = () => {
      if (expired) return;
      expired = true;
      clearTimeout(timer);
      try { writeActivity(uid, 0); } catch { /* fail closed locally */ }
      setUser(null);
      void signOut(auth).catch(() => { /* expired session stays blocked locally */ });
    };
    const check = () => {
      if (expired) return;
      clearTimeout(timer);
      const now = Date.now();
      const last = readActivity(uid);
      if (isIdleExpired(last, now)) { expire(); return; }
      timer = setTimeout(check, ADMIN_IDLE_MS - (now - last));
    };
    const activity = (event: Event) => {
      if (expired || !event.isTrusted) return;
      if (!/^\/atelier(?:\/|$)/.test(window.location.pathname)) return;
      const now = Date.now();
      const last = readActivity(uid);
      if (isIdleExpired(last, now)) { expire(); return; }
      try { writeActivity(uid, now); } catch { expire(); return; }
      check();
    };
    const events = ['pointerdown', 'keydown', 'touchstart', 'wheel'] as const;
    for (const event of events) window.addEventListener(event, activity, { passive: true });
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    check();
    return () => {
      clearTimeout(timer);
      for (const event of events) window.removeEventListener(event, activity);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, [uid]);

  const login = async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth?.app) throw new Error('Administrator authentication is not configured.');
    signingIn.current = true;
    try {
      await setPersistence(auth, browserSessionPersistence);
      const credential = await signInWithEmailAndPassword(auth, email, password);
      if (!(await isAdministrator(credential.user))) throw new Error('Administrator permission required.');
      writeActivity(credential.user.uid, Date.now());
    } catch (error) {
      setUser(null);
      await signOut(auth);
      throw error;
    } finally {
      signingIn.current = false;
    }
  };

  const logout = async () => {
    if (auth?.currentUser) {
      try { writeActivity(auth.currentUser.uid, 0); } catch { /* sign out regardless */ }
    }
    setUser(null);
    if (isFirebaseConfigured && auth?.app) await signOut(auth);
  };

  const changePassword = async (newPassword: string) => {
    const current = auth?.currentUser;
    if (!current || !(await isAdministrator(current))) throw new Error('Administrator permission required.');
    await updatePassword(current, newPassword);
  };

  return <AuthContext.Provider value={{ user, loading, isDemoMode: !isFirebaseConfigured, login, logout, changePassword }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
