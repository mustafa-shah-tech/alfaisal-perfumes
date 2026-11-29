// ============================================================
// Auth Context — Firebase Authentication Provider
// ============================================================
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
  isDemoMode: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
}

const ADMIN_DENIED_MESSAGE =
  'Access denied. This account does not have administrator privileges.';

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAdmin: false,
  loading: true,
  authError: null,
  isDemoMode: false,
  login: async () => {},
  logout: async () => {},
  changePassword: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    // Live Firebase Authentication
    try {
      if (auth && Object.keys(auth).length > 0) {
        const unsubscribe = onAuthStateChanged(
          auth,
          async (currentUser) => {
            if (!currentUser) {
              setUser(null);
              setIsAdmin(false);
              setLoading(false);
              return;
            }

            try {
              const tokenResult = await currentUser.getIdTokenResult();
              if (tokenResult.claims.admin === true) {
                setUser(currentUser);
                setIsAdmin(true);
                setAuthError(null);
              } else {
                setAuthError(ADMIN_DENIED_MESSAGE);
                await signOut(auth);
                setUser(null);
                setIsAdmin(false);
              }
            } catch (err) {
              console.warn('Admin claim verification failed:', err);
              setAuthError('Unable to verify administrator privileges.');
              await signOut(auth);
              setUser(null);
              setIsAdmin(false);
            } finally {
              setLoading(false);
            }
          },
          (err) => {
            console.warn('Auth state notice:', err);
            setLoading(false);
          }
        );
        return () => {
          if (typeof unsubscribe === 'function') unsubscribe();
        };
      } else {
        setLoading(false);
      }
    } catch (err) {
      console.warn('Auth state observer note:', err);
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase Authentication is not configured.');
    }

    setAuthError(null);
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const tokenResult = await credential.user.getIdTokenResult(true);
    if (tokenResult.claims.admin !== true) {
      setAuthError(ADMIN_DENIED_MESSAGE);
      await signOut(auth);
      setUser(null);
      setIsAdmin(false);
      throw new Error(ADMIN_DENIED_MESSAGE);
    }

    setUser(credential.user);
    setIsAdmin(true);
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth && Object.keys(auth).length > 0) {
      await signOut(auth);
    }
    setUser(null);
    setIsAdmin(false);
    setAuthError(null);
  };

  const changePassword = async (newPassword: string) => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase Authentication is not configured.');
    }
    if (!auth?.currentUser) throw new Error('No user logged in');
    await updatePassword(auth.currentUser, newPassword);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        authError,
        isDemoMode: !isFirebaseConfigured,
        login,
        logout,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
