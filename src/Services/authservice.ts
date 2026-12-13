import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './firebase';
import { getAuthEmailByPhone } from './firestoreService';

export function normalizeCanonicalPhone(phone?: string | null): string {
  const digits = String(phone ?? '').replace(/\D/g, '');
  return digits.length > 10 && digits.startsWith('91') ? digits.slice(-10) : digits;
}

/**
 * Convert a mobile number (e.g. "9876543210" or "+91 98765 43210") to a fallback
 * Firebase Auth identifier when no real email was provided during registration.
 */
export function normalizeAuthEmail(phoneOrEmail: string): string {
  const trimmed = phoneOrEmail.trim();
  if (trimmed.includes('@')) return trimmed.toLowerCase();
  const canonical = normalizeCanonicalPhone(trimmed);
  return `${canonical}@lvagencies.app`;
}

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  if (!isFirebaseConfigured || !auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function loginWithMobilePassword(
  mobileOrEmail: string,
  password: string,
): Promise<User> {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured.');
  }

  let email = normalizeAuthEmail(mobileOrEmail);
  if (!mobileOrEmail.includes('@')) {
    const canonicalPhone = normalizeCanonicalPhone(mobileOrEmail);
    const mappedEmail = await getAuthEmailByPhone(canonicalPhone).catch(() => null);
    if (mappedEmail) {
      email = mappedEmail;
    }
  }

  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function registerRetailerAuth(
  mobile: string,
  email: string | undefined,
  password: string,
): Promise<{ user: User; authEmail: string }> {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured.');
  }
  const authEmail = email?.trim() ? email.trim().toLowerCase() : normalizeAuthEmail(mobile);
  const credential = await createUserWithEmailAndPassword(auth, authEmail, password);
  return { user: credential.user, authEmail };
}

export async function sendPasswordReset(email: string): Promise<void> {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured.');
  }
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function logoutAuth(): Promise<void> {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
}
