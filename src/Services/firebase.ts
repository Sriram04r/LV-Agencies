import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
import { getFirestore, initializeFirestore, type Firestore } from 'firebase/firestore';
import { fileAsyncStorage } from './sessionStorage';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
);

let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

if (isFirebaseConfigured) {
  const alreadyInitialized = getApps().length > 0;
  app = alreadyInitialized ? getApps()[0] : initializeApp(firebaseConfig);

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const authModule = require('firebase/auth');
    const persistence = authModule.getReactNativePersistence?.(fileAsyncStorage);
    authInstance = persistence
      ? initializeAuth(app, { persistence })
      : getAuth(app);
  } catch {
    authInstance = getAuth(app);
  }

  try {
    // Force long polling for React Native / Expo Go so Firestore doesn't stall on WebChannel.
    dbInstance = initializeFirestore(app, {
      experimentalForceLongPolling: true,
    });
  } catch {
    dbInstance = getFirestore(app);
  }
}

export const firebaseApp = app;
export const auth = authInstance;
export const db = dbInstance;
