import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  loginWithMobilePassword,
  logoutAuth,
  normalizeCanonicalPhone,
  registerRetailerAuth,
  sendPasswordReset,
  subscribeAuthState,
} from '../Services/authService';
import { isFirebaseConfigured } from '../Services/firebase';
import {
  findRetailerByPhone,
  getRetailerProfile,
  saveAdminPushToken,
  savePhoneAuthLookup,
  saveRetailerAddress,
  saveRetailerProfile,
  saveRetailerPushToken,
} from '../Services/firestoreService';
import { registerForPushNotificationsAsync } from '../Services/notificationService';
import {
  clearPersistedSession,
  loadPersistedSession,
  savePersistedSession,
} from '../Services/sessionStorage';
import type { RetailerProfile } from '../types/models';

const ADMIN_PHONES = ['9705567345'];

export function isAdminRetailer(profile: RetailerProfile | null): boolean {
  if (!profile) return false;
  if (profile.role === 'admin') return true;
  return ADMIN_PHONES.includes(normalizeCanonicalPhone(profile.phone));
}

interface AuthContextValue {
  uid: string | null;
  isAuthReady: boolean;
  isSignedIn: boolean;
  isRegistered: boolean;
  isAdmin: boolean;
  adminViewMode: 'admin' | 'retailer';
  setAdminViewMode: (mode: 'admin' | 'retailer') => void;
  retailer: RetailerProfile | null;
  signInWithCredentials: (mobileOrEmail: string, password: string) => Promise<void>;
  completeRegistration: (profile: RetailerProfile, password?: string) => Promise<void>;
  updateRetailerProfile: (updated: RetailerProfile) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  completePhoneOtpLogin: (mobile: string) => Promise<void>;
  signInDemo: () => void;
  signOut: () => Promise<void>;
}

const defaultRetailer: RetailerProfile = {
  fullName: 'Sriram',
  phone: '+91 98765 43210',
  email: 'sriramatraders@gmail.com',
  shopName: 'Sri Rama Traders',
  shopType: 'Retail Grocery / Kirana',
  gstNumber: '37AABCS1429B1Z5',
  shopAddress: 'Tanuku, AP - 534211',
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [uid, setUid] = useState<string | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [retailer, setRetailer] = useState<RetailerProfile | null>(null);
  const [adminViewMode, setAdminViewMode] = useState<'admin' | 'retailer'>('admin');
  const isRegisteringRef = useRef(false);

  const isAdmin = isAdminRetailer(retailer);

  useEffect(() => {
    if (!uid || !isSignedIn) return;
    let active = true;
    registerForPushNotificationsAsync()
      .then((token) => {
        if (!active || !token) return;
        saveRetailerPushToken(uid, token).catch(() => {});
        if (isAdmin) {
          saveAdminPushToken(token).catch(() => {});
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [uid, isSignedIn, isAdmin]);

  useEffect(() => {
    let mounted = true;
    let unsubscribe = () => {};

    async function initAuth() {
      const saved = await loadPersistedSession();
      if (mounted && saved) {
        setUid(saved.uid);
        setRetailer(saved.retailer);
        setIsRegistered(true);
        setIsSignedIn(true);
        setAdminViewMode(isAdminRetailer(saved.retailer) ? 'admin' : 'retailer');
        setIsAuthReady(true);
      }

      unsubscribe = subscribeAuthState(async (user) => {
        if (!mounted || isRegisteringRef.current) return;
        if (!user) {
          const cached = await loadPersistedSession();
          if (!cached && mounted) {
            setUid(null);
            setIsSignedIn(false);
            setIsRegistered(false);
            setRetailer(null);
          }
          if (mounted) setIsAuthReady(true);
          return;
        }

        setUid(user.uid);
        setIsSignedIn(true);

        try {
          const profile = await getRetailerProfile(user.uid);
          if (profile && mounted) {
            setRetailer(profile);
            setIsRegistered(true);
            setAdminViewMode(isAdminRetailer(profile) ? 'admin' : 'retailer');
            await savePersistedSession({ uid: user.uid, retailer: profile });
          }
        } catch {
          // Keep session active even if Firestore read fails offline.
        } finally {
          if (mounted) setIsAuthReady(true);
        }
      });
    }

    initAuth();

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  async function signInWithCredentials(mobileOrEmail: string, password: string) {
    if (!isFirebaseConfigured) {
      const demo = {
        ...defaultRetailer,
        phone: mobileOrEmail.trim() || defaultRetailer.phone,
      };
      await savePersistedSession({ uid: null, retailer: demo });
      setRetailer(demo);
      setAdminViewMode(isAdminRetailer(demo) ? 'admin' : 'retailer');
      setIsRegistered(true);
      setIsSignedIn(true);
      return;
    }

    const user = await loginWithMobilePassword(mobileOrEmail, password);
    setUid(user.uid);
    const profile = await getRetailerProfile(user.uid);
    const activeProfile = profile ?? {
      ...defaultRetailer,
      uid: user.uid,
      phone: mobileOrEmail.trim(),
    };
    await savePersistedSession({ uid: user.uid, retailer: activeProfile });
    setRetailer(activeProfile);
    setAdminViewMode(isAdminRetailer(activeProfile) ? 'admin' : 'retailer');
    setIsRegistered(true);
    setIsSignedIn(true);
  }

  async function completeRegistration(profile: RetailerProfile, password?: string) {
    isRegisteringRef.current = true;
    try {
      let activeUid = uid;
      let authEmail = profile.email?.trim().toLowerCase() ?? '';

      if (isFirebaseConfigured && !activeUid && password) {
        const created = await registerRetailerAuth(profile.phone, profile.email, password);
        activeUid = created.user.uid;
        authEmail = created.authEmail;
      }

      const role = ADMIN_PHONES.includes(normalizeCanonicalPhone(profile.phone))
        ? 'admin'
        : 'retailer';

      const fullProfile: RetailerProfile = {
        ...profile,
        role,
        approvalStatus: role === 'admin' ? 'approved' : 'pending',
        uid: activeUid ?? undefined,
      };

      if (activeUid) {
        await saveRetailerProfile(activeUid, fullProfile);
        await saveRetailerAddress(activeUid, {
          id: 'addr-1',
          label: 'Primary Store',
          shopName: profile.shopName,
          addressLine: profile.shopAddress,
          pincode: '534211',
          phone: profile.phone,
          isDefault: true,
        });
        if (authEmail) {
          await savePhoneAuthLookup(normalizeCanonicalPhone(profile.phone), authEmail, activeUid);
        }
        await logoutAuth();
      }

      await clearPersistedSession();
      setUid(null);
      setRetailer(null);
      setIsRegistered(false);
      setIsSignedIn(false);
    } finally {
      isRegisteringRef.current = false;
    }
  }

  async function updateRetailerProfile(updated: RetailerProfile) {
    const nextProfile: RetailerProfile = {
      ...updated,
      role: retailer?.role ?? (isAdminRetailer(updated) ? 'admin' : 'retailer'),
      uid: uid ?? updated.uid,
    };
    if (uid) {
      await saveRetailerProfile(uid, nextProfile);
    }
    await savePersistedSession({ uid, retailer: nextProfile });
    setRetailer(nextProfile);
  }

  async function resetPassword(email: string) {
    await sendPasswordReset(email);
  }

  async function completePhoneOtpLogin(mobile: string) {
    const canonical = normalizeCanonicalPhone(mobile);
    const profile = await findRetailerByPhone(canonical);
    if (!profile || !profile.uid) {
      throw new Error('No registered shop found for this mobile number. Please Register first.');
    }
    await savePersistedSession({ uid: profile.uid, retailer: profile });
    setUid(profile.uid);
    setRetailer(profile);
    setAdminViewMode(isAdminRetailer(profile) ? 'admin' : 'retailer');
    setIsRegistered(true);
    setIsSignedIn(true);
  }

  function signInDemo() {
    savePersistedSession({ uid: null, retailer: defaultRetailer }).catch(() => {});
    setRetailer(defaultRetailer);
    setAdminViewMode('retailer');
    setIsRegistered(true);
    setIsSignedIn(true);
  }

  async function signOut() {
    await clearPersistedSession();
    await logoutAuth();
    setUid(null);
    setIsSignedIn(false);
    setIsRegistered(false);
    setRetailer(null);
    setAdminViewMode('admin');
  }

  return (
    <AuthContext.Provider
      value={{
        uid,
        isAuthReady,
        isSignedIn,
        isRegistered,
        isAdmin,
        adminViewMode,
        setAdminViewMode,
        retailer,
        signInWithCredentials,
        completeRegistration,
        updateRetailerProfile,
        resetPassword,
        completePhoneOtpLogin,
        signInDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
