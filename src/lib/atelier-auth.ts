'use client';

import { getAuth, type Auth } from 'firebase/auth';
import { app, isFirebaseConfigured } from '@/lib/firebase';

// Keep the existing default app so staff sessions and authenticated Firestore access still use the same identity.
let auth: Auth;
try {
  auth = isFirebaseConfigured && app?.name ? getAuth(app) : {} as Auth;
} catch {
  auth = {} as Auth;
}

export { auth };
