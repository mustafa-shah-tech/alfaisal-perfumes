'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, onIdTokenChanged, signInWithEmailAndPassword, signOut, updatePassword } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';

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

  const login = async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth?.app) throw new Error('Administrator authentication is not configured.');
    const credential = await signInWithEmailAndPassword(auth, email, password);
    try {
      if (!(await isAdministrator(credential.user))) throw new Error('Administrator permission required.');
    } catch (error) {
      setUser(null);
      await signOut(auth);
      throw error;
    }
  };

  const logout = async () => {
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
