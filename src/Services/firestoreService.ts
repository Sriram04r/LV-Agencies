import {
  arrayUnion,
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
import { db, isFirebaseConfigured } from './firebase';
import type {
  DeliveryAddress,
  DeliveryConfig,
  Order,
  OrderStatus,
  Product,
  RetailerProfile,
} from '../types/models';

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

export async function getAuthEmailByPhone(canonicalPhone: string): Promise<string | null> {
  if (!isFirebaseConfigured || !db || !canonicalPhone) return null;
  const snap = await getDoc(doc(db, 'retailerLookup', canonicalPhone));
  if (!snap.exists()) return null;
  const data = snap.data() as { authEmail?: string };
  return data.authEmail ?? null;
}

export async function savePhoneAuthLookup(
  canonicalPhone: string,
  authEmail: string,
): Promise<void> {
  if (!isFirebaseConfigured || !db || !canonicalPhone) return;
  await setDoc(
    doc(db, 'retailerLookup', canonicalPhone),
    { authEmail, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function getRetailerProfile(uid: string): Promise<RetailerProfile | null> {
  if (!isFirebaseConfigured || !db) return null;
  const snap = await getDoc(doc(db, 'retailers', uid));
  if (!snap.exists()) return null;
  return { uid, ...(snap.data() as Omit<RetailerProfile, 'uid'>) };
}

export async function saveRetailerProfile(
  uid: string,
  profile: RetailerProfile,
): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  const cleanProfile = Object.fromEntries(
    Object.entries({ ...profile, uid }).filter(([, value]) => value !== undefined),
  );
  await setDoc(
    doc(db, 'retailers', uid),
    {
      ...cleanProfile,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function getRetailerAddresses(uid: string): Promise<DeliveryAddress[]> {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(collection(db, 'retailers', uid, 'addresses'));
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<DeliveryAddress, 'id'>),
  }));
}

export async function saveRetailerAddress(
  uid: string,
  address: DeliveryAddress,
): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await setDoc(doc(db, 'retailers', uid, 'addresses', address.id), stripUndefined(address), {
    merge: true,
  });
}

export function subscribeProducts(onProducts: (products: Product[]) => void): () => void {
  if (!isFirebaseConfigured || !db) return () => {};
  const productsQuery = query(collection(db, 'products'), where('active', '==', true));
  return onSnapshot(productsQuery, (snapshot) => {
    if (snapshot.empty) return;
    const list = snapshot.docs.map((document) => ({
      id: document.id,
      ...(document.data() as Omit<Product, 'id'>),
    }));
    onProducts(list);
  });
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
  const ordersQuery = query(
    collection(db, 'orders'),
    where('retailerId', '==', uid),
  );
  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onOrders(list);
    },
    () => {
      // Ignore permission errors silently until Firestore rules are configured.
    },
  );
}

export function subscribeAllOrders(onOrders: (orders: Order[]) => void): () => void {
  if (!isFirebaseConfigured || !db) return () => {};
  return onSnapshot(
    collection(db, 'orders'),
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onOrders(list);
    },
    () => {
      // Ignore permission errors silently.
    },
  );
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
  return onSnapshot(
    doc(db, 'config', 'delivery'),
    (snap) => {
      if (!snap.exists()) return;
      onConfig(snap.data() as DeliveryConfig);
    },
    () => {
      // Ignore missing/permission errors silently.
    },
  );
}

export async function saveDeliveryConfig(config: DeliveryConfig): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await setDoc(
    doc(db, 'config', 'delivery'),
    {
      ...config,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function saveAdminPushToken(token: string): Promise<void> {
  if (!isFirebaseConfigured || !db || !token) return;
  await setDoc(
    doc(db, 'config', 'adminPush'),
    {
      tokens: arrayUnion(token),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function getAdminPushTokens(): Promise<string[]> {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDoc(doc(db, 'config', 'adminPush'));
  if (!snap.exists()) return [];
  const data = snap.data() as { tokens?: string[] };
  return Array.isArray(data.tokens) ? data.tokens : [];
}

export async function saveRetailerPushToken(uid: string, token: string): Promise<void> {
  if (!isFirebaseConfigured || !db || !uid || !token) return;
  await setDoc(
    doc(db, 'retailers', uid),
    {
      pushToken: token,
      pushUpdatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function getRetailerPushToken(uid: string): Promise<string | null> {
  if (!isFirebaseConfigured || !db || !uid) return null;
  const snap = await getDoc(doc(db, 'retailers', uid));
  if (!snap.exists()) return null;
  const data = snap.data() as { pushToken?: string };
  return data.pushToken ?? null;
}
