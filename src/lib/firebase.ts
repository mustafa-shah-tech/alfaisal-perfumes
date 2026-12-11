// ============================================================
// Firebase Client SDK — Initialization
// ============================================================
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';

export const isFirebaseConfigured = [
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
].every(value => Boolean(value?.trim()) && !/dummykey|your_project|your_api_key|your_app_id/i.test(value || ''));

// A design-only preview must be explicitly enabled and never takes live data.
export const isDesignPreview = process.env.NEXT_PUBLIC_DESIGN_PREVIEW === 'true' && !isFirebaseConfigured;

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyDummyKeyForBuildOnly1234567890',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'alfaisal-perfumes.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'alfaisal-perfumes',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'alfaisal-perfumes.appspot.com',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '123456789012',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:123456789012:web:abcdef1234567890',
};

// Initialize Firebase only once
let app: FirebaseApp;
let db: Firestore;

try {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured');
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  db = getFirestore(app);
} catch {
  app = {} as FirebaseApp;
  db = {} as Firestore;
}

export { app, db };
export default app;
