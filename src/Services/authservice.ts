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

export interface PhoneOtpConfirmation {
  confirm: (code: string) => Promise<unknown>;
}

export async function sendPhoneOtp(mobile: string): Promise<PhoneOtpConfirmation> {
  const canonical = normalizeCanonicalPhone(mobile);
  if (canonical.length < 10) {
    throw new Error('Enter a valid 10-digit mobile number.');
  }
  const e164 = `+91${canonical}`;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const rnfb = require('@react-native-firebase/auth');
    if (typeof rnfb.signInWithPhoneNumber === 'function' && typeof rnfb.getAuth === 'function') {
      const confirmation = await rnfb.signInWithPhoneNumber(rnfb.getAuth(), e164);
      return confirmation as PhoneOtpConfirmation;
    }
    if (typeof rnfb.default === 'function') {
      const confirmation = await rnfb.default().signInWithPhoneNumber(e164);
      return confirmation as PhoneOtpConfirmation;
    }
    throw new Error('Phone OTP module is not available in this build.');
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('Native') || msg.includes('module')) {
      throw new Error('SMS OTP requires the EAS Android build.');
    }
    throw err;
  }
}

export async function logoutAuth(): Promise<void> {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
}
