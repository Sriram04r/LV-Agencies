import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';
import type {
  DeliveryAddress,
  DeliveryConfig,
  Order,
  OrderStatus,
  Product,
  RetailerProfile,
} from '../types';

export const ADMIN_PHONES = ['9705567345'];

export function normalizeCanonicalPhone(phone?: string | null): string {
  const digits = String(phone ?? '').replace(/\D/g, '');
  return digits.length > 10 && digits.startsWith('91') ? digits.slice(-10) : digits;
}

export function isAdminRetailer(profile: RetailerProfile | null): boolean {
  if (!profile) return false;
  if (profile.role === 'admin') return true;
  return ADMIN_PHONES.includes(normalizeCanonicalPhone(profile.phone));
}

function normalizeAuthEmail(phoneOrEmail: string): string {
  const trimmed = phoneOrEmail.trim();
  if (trimmed.includes('@')) return trimmed.toLowerCase();
  const canonical = normalizeCanonicalPhone(trimmed);
  return `${canonical}@lvagencies.app`;
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        clean[k] = stripUndefined(v);
      }
    }
    return clean as T;
  }
  return value;
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  if (!isFirebaseConfigured || !auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
}

export async function loginWithMobilePassword(
  mobileOrEmail: string,
  password: string,
): Promise<User> {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured.');
  }
  const trimmed = mobileOrEmail.trim();
  let loginEmail = normalizeAuthEmail(trimmed);
  if (!trimmed.includes('@') && db) {
    const canonical = normalizeCanonicalPhone(trimmed);
    const snap = await getDoc(doc(db, 'retailerLookup', canonical));
    if (snap.exists()) {
      const data = snap.data() as { authEmail?: string };
      if (data.authEmail) loginEmail = data.authEmail;
    }
  }
  const cred = await signInWithEmailAndPassword(auth, loginEmail, password);
  return cred.user;
}

export async function registerRetailerAccount(
  profile: RetailerProfile,
  password: string,
): Promise<void> {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error('Firebase is not configured.');
  }
  const canonical = normalizeCanonicalPhone(profile.phone);
  const authEmail = profile.email?.trim()
    ? profile.email.trim().toLowerCase()
    : normalizeAuthEmail(profile.phone);

  const cred = await createUserWithEmailAndPassword(auth, authEmail, password);
  const uid = cred.user.uid;
  const role: 'admin' | 'retailer' = ADMIN_PHONES.includes(canonical) ? 'admin' : 'retailer';

  const cleanProfile = stripUndefined({
    ...profile,
    uid,
    role,
  });

  await setDoc(
    doc(db, 'retailers', uid),
    {
      ...cleanProfile,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  await setDoc(
    doc(db, 'retailers', uid, 'addresses', 'addr-1'),
    {
      id: 'addr-1',
      label: 'Primary Store',
      shopName: profile.shopName,
      addressLine: profile.shopAddress,
      pincode: '534211',
      phone: profile.phone,
      isDefault: true,
    },
    { merge: true },
  );

  await setDoc(
    doc(db, 'retailerLookup', canonical),
    { authEmail, updatedAt: serverTimestamp() },
    { merge: true },
  );

  await signOut(auth);
}

export async function sendResetEmail(email: string): Promise<void> {
  if (!isFirebaseConfigured || !auth) throw new Error('Firebase is not configured.');
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function logoutUser(): Promise<void> {
  if (!isFirebaseConfigured || !auth) return;
  await signOut(auth);
}

export async function getRetailerProfile(uid: string): Promise<RetailerProfile | null> {
  if (!isFirebaseConfigured || !db) return null;
  const snap = await getDoc(doc(db, 'retailers', uid));
  if (!snap.exists()) return null;
  return { uid, ...(snap.data() as Omit<RetailerProfile, 'uid'>) };
}

export async function getRetailerAddresses(uid: string): Promise<DeliveryAddress[]> {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(collection(db, 'retailers', uid, 'addresses'));
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<DeliveryAddress, 'id'>),
  }));
}

export async function saveOrderToFirestore(uid: string, order: Order): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  const cleanOrder = stripUndefined(order);
  await setDoc(doc(db, 'orders', order.id), {
    ...cleanOrder,
    retailerId: uid,
    serverCreatedAt: serverTimestamp(),
  });
}

export function subscribeRetailerOrders(
  uid: string,
  onOrders: (orders: Order[]) => void,
): () => void {
  if (!isFirebaseConfigured || !db) return () => {};
  const q = query(collection(db, 'orders'), where('retailerId', '==', uid));
  return onSnapshot(q, (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    onOrders(list);
  });
}

export function subscribeAllOrders(onOrders: (orders: Order[]) => void): () => void {
  if (!isFirebaseConfigured || !db) return () => {};
  return onSnapshot(collection(db, 'orders'), (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    onOrders(list);
  });
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'orders', orderId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export function subscribeDeliveryConfig(
  onConfig: (config: DeliveryConfig) => void,
): () => void {
  if (!isFirebaseConfigured || !db) return () => {};
  return onSnapshot(doc(db, 'config', 'delivery'), (snap) => {
    if (!snap.exists()) return;
    onConfig(snap.data() as DeliveryConfig);
  });
}

export async function saveDeliveryConfig(config: DeliveryConfig): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await setDoc(
    doc(db, 'config', 'delivery'),
    { ...config, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export const DEFAULT_VILLAGES = [
  'Undrajavaram',
  'Palangi',
  'Chivatam',
  'Savaram',
  'Mortha',
  'Velagadurru',
  'Taatiparru',
];

export function subscribeVillages(onVillages: (villages: string[]) => void): () => void {
  if (!isFirebaseConfigured || !db) return () => {};
  return onSnapshot(
    doc(db, 'config', 'villages'),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as { list?: string[] };
      if (Array.isArray(data.list) && data.list.length > 0) {
        onVillages(data.list);
      }
    },
    () => {},
  );
}

export function subscribeCatalog(onProducts: (products: Product[]) => void): () => void {
  if (!isFirebaseConfigured || !db) return () => {};
  return onSnapshot(
    doc(db, 'config', 'catalog'),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as { products?: Product[] };
      if (Array.isArray(data.products) && data.products.length > 0) {
        onProducts(data.products);
      }
    },
    () => {},
  );
}

export async function saveCatalogToFirestore(products: Product[]): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await setDoc(
    doc(db, 'config', 'catalog'),
    {
      products,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}
