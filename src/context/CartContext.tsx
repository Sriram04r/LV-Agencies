import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { isFirebaseConfigured } from '../Services/firebase';
import {
  getAdminPushTokens,
  getRetailerAddresses,
  getRetailerPushToken,
  saveCatalogToFirestore,
  saveDeliveryConfig,
  saveOrderToFirestore,
  saveRetailerAddress,
  subscribeAllOrders,
  subscribeCatalog,
  subscribeDeliveryConfig,
  subscribeProducts,
  subscribeRetailerOrders,
  updateOrderStatusInFirestore,
  verifyOrderPaymentInFirestore,
} from '../Services/firestoreService';
import { sendExpoPushNotifications } from '../Services/notificationService';
import { useAuth } from './AuthContext';
import {
  calculateTetraConversion,
  type DeliveryAddress,
  type DeliveryConfig,
  type FreeGiftType,
  type Order,
  type OrderItem,
  type OrderStatus,
  type PaymentMethodType,
  type Product,
  type ProductVariant,
} from '../types/models';

const demoProducts: Product[] = [
  {
    id: 'coca-cola',
    name: 'Coca-Cola',
    subtitle: 'Carbonated Soft Drink (Case)',
    pack: '1 L',
    category: 'Soft Drinks',
    price: 700,
    tone: '#D71920',
    imageKey: 'coca-cola-1l',
    inStock: true,
    variants: [
      { id: 'coca-cola-1l', label: '1 L', imageKey: 'coca-cola-1l', price: 700, freeWaterBottles: 3 },
    ],
  },
  {
    id: 'thums-up',
    name: 'Thums Up',
    subtitle: 'Strong Cola Soft Drink (Case)',
    pack: '200 ml – 2.25 L',
    category: 'Soft Drinks',
    price: 205,
    tone: '#1D3557',
    imageKey: 'thumsup-main',
    inStock: true,
    variants: [
      { id: 'thumsup-200-rgb', label: '200 ml RGB', imageKey: 'thumsup-200-rgb', price: 205 },
      { id: 'thumsup-250-sugar', label: '250 ml (Sugar)', imageKey: 'thumsup-250-sugar', price: 555, freeWaterBottles: 2 },
      { id: 'thumsup-250-nosugar', label: '250 ml (No Sugar)', imageKey: 'thumsup-250-nosugar', price: 255 },
      { id: 'thumsup-750', label: '750 ml', imageKey: 'thumsup-750', price: 660 },
      { id: 'thumsup-1l', label: '1 L', imageKey: 'thumsup-1l', price: 700, freeWaterBottles: 3 },
      { id: 'thumsup-225l', label: '2.25 L', imageKey: 'thumsup-225l', price: 830, freeWaterBottles: 3 },
    ],
  },
  {
    id: 'sprite',
    name: 'Sprite',
    subtitle: 'Lemon-Lime Soft Drink (Case)',
    pack: '200 ml – 2.25 L',
    category: 'Soft Drinks',
    price: 205,
    tone: '#169C46',
    imageKey: 'sprite-main',
    inStock: true,
    variants: [
      { id: 'sprite-200-rgb', label: '200 ml RGB', imageKey: 'sprite-200-rgb', price: 205 },
      { id: 'sprite-250-sugar', label: '250 ml (Sugar)', imageKey: 'sprite-250-sugar', price: 555, freeWaterBottles: 2 },
      { id: 'sprite-250-nosugar', label: '250 ml (No Sugar)', imageKey: 'sprite-250-nosugar', price: 255 },
      { id: 'sprite-750', label: '750 ml', imageKey: 'sprite-750', price: 660 },
      { id: 'sprite-1l', label: '1 L', imageKey: 'sprite-1l', price: 700, freeWaterBottles: 3 },
      { id: 'sprite-225l', label: '2.25 L', imageKey: 'sprite-225l', price: 830, freeWaterBottles: 3 },
    ],
  },
  {
    id: 'fanta',
    name: 'Fanta',
    subtitle: 'Orange Soft Drink (Case)',
    pack: '200 ml – 2.25 L',
    category: 'Soft Drinks',
    price: 205,
    tone: '#F57C00',
    imageKey: 'fanta-main',
    inStock: true,
    variants: [
      { id: 'fanta-200-rgb', label: '200 ml RGB', imageKey: 'fanta-200-rgb', price: 205 },
      { id: 'fanta-250', label: '250 ml', imageKey: 'fanta-250', price: 555, freeWaterBottles: 2 },
      { id: 'fanta-1l', label: '1 L', imageKey: 'fanta-main', price: 700, freeWaterBottles: 3 },
      { id: 'fanta-225l', label: '2.25 L', imageKey: 'fanta-225l', price: 830, freeWaterBottles: 3 },
    ],
  },
  {
    id: 'limca',
    name: 'Limca',
    subtitle: 'Lime & Lemoni Soft Drink (Case)',
    pack: '200 ml – 2.25 L',
    category: 'Soft Drinks',
    price: 205,
    tone: '#43A047',
    imageKey: 'limca-main',
    inStock: true,
    variants: [
      { id: 'limca-200-rgb', label: '200 ml RGB', imageKey: 'limca-200-rgb', price: 205 },
      { id: 'limca-250', label: '250 ml', imageKey: 'limca-250', price: 555, freeWaterBottles: 2 },
      { id: 'limca-1l', label: '1 L', imageKey: 'limca-main', price: 700, freeWaterBottles: 3 },
      { id: 'limca-225l', label: '2.25 L', imageKey: 'limca-225l', price: 830, freeWaterBottles: 3 },
    ],
  },
  {
    id: 'charged',
    name: 'Charged',
    subtitle: 'Berry Bolt Energy Drink (Case)',
    pack: '250 ml',
    category: 'Soft Drinks',
    price: 555,
    tone: '#8E24AA',
    imageKey: 'charged-main',
    inStock: true,
    variants: [
      { id: 'charged-250', label: '250 ml', imageKey: 'charged-250', price: 555, freeWaterBottles: 2 },
    ],
  },
  {
    id: 'maaza',
    name: 'Maaza',
    subtitle: 'Mango Fruit Drink (Case)',
    pack: '200 ml – 1 L',
    category: 'Juices',
    price: 205,
    tone: '#F4A100',
    imageKey: 'maaza-main',
    inStock: true,
    variants: [
      { id: 'maaza-200-rgb', label: '200 ml RGB', imageKey: 'maaza-200-rgb', price: 205 },
      { id: 'maaza-pet', label: '600 ml PET', imageKey: 'maaza-pet', price: 320 },
      { id: 'maaza-1l', label: '1 L', imageKey: 'maaza-1l', price: 700, freeWaterBottles: 3 },
    ],
  },
  {
    id: 'minute-maid-pulpy',
    name: 'Minute Maid Pulpy Orange',
    subtitle: 'Orange Fruit Drink (Case)',
    pack: '250 ml – 1 L',
    category: 'Juices',
    price: 555,
    tone: '#FB8C00',
    imageKey: 'pulpy-main',
    inStock: true,
    variants: [
      { id: 'pulpy-250', label: '250 ml', imageKey: 'pulpy-250', price: 555, freeWaterBottles: 2 },
      { id: 'pulpy-1l', label: '1 L', imageKey: 'pulpy-1l', price: 700, freeWaterBottles: 3 },
    ],
  },
  {
    id: 'minute-maid-apple',
    name: 'Minute Maid Apple',
    subtitle: 'Apple Fruit Drink (Case)',
    pack: '200 ml Case & PET',
    category: 'Juices',
    price: 320,
    tone: '#00838F',
    imageKey: 'apple-main',
    inStock: true,
    variants: [
      { id: 'apple-pack', label: '200 ml (Full Case)', imageKey: 'apple-pack', price: 320 },
      { id: 'apple-pet', label: 'PET Bottle', imageKey: 'apple-pet', price: 0 },
    ],
  },
  {
    id: 'kinley-water',
    name: 'Kinley Water',
    subtitle: 'Packaged Drinking Water (Case)',
    pack: '500 ml – 2 L',
    category: 'Water',
    price: 180,
    tone: '#1976D2',
    imageKey: 'kinley-water-main',
    inStock: true,
    variants: [
      { id: 'water-500', label: '500 ml', imageKey: 'water-500', price: 180 },
      { id: 'water-1l', label: '1 L', imageKey: 'water-1l', price: 190 },
      { id: 'water-2l', label: '2 L', imageKey: 'water-2l', price: 210 },
    ],
  },
  {
    id: 'kinley-soda',
    name: 'Kinley Soda',
    subtitle: 'Carbonated Club Soda (Case)',
    pack: '200 ml – 1 L',
    category: 'Soda',
    price: 205,
    tone: '#0D47A1',
    imageKey: 'kinley-soda-main',
    inStock: true,
    variants: [
      { id: 'soda-200-rgb', label: '200 ml RGB', imageKey: 'soda-200-rgb', price: 205 },
      { id: 'soda-250', label: '250 ml', imageKey: 'soda-250', price: 255 },
      { id: 'soda-750', label: '750 ml', imageKey: 'soda-750', price: 0 },
      { id: 'soda-1l', label: '1 L', imageKey: 'soda-1l', price: 700, freeWaterBottles: 3 },
    ],
  },
  {
    id: 'jeera-soda',
    name: 'Jeera Soda',
    subtitle: 'Masala Jeera Carbonated Drink (Case)',
    pack: '250 ml',
    category: 'Soda',
    price: 255,
    tone: '#5D4037',
    imageKey: 'jeera-main',
    inStock: true,
    variants: [{ id: 'jeera-250', label: '250 ml', imageKey: 'jeera-250', price: 255 }],
  },
  {
    id: 'kinley-nimma-soda',
    name: 'Kinley Nimma Soda',
    subtitle: 'Nimbu Masala Carbonated Drink (Case)',
    pack: '250 ml',
    category: 'Soda',
    price: 255,
    tone: '#689F38',
    imageKey: 'nimma-main',
    inStock: true,
    variants: [{ id: 'nimma-250', label: '250 ml', imageKey: 'nimma-250', price: 255 }],
  },
];

const defaultAddresses: DeliveryAddress[] = [
  {
    id: 'addr-1',
    label: 'Primary Store',
    shopName: 'Sri Rama Traders',
    addressLine: 'Tanuku, AP - 534211',
    pincode: '534211',
    phone: '+91 98765 43210',
    isDefault: true,
  },
];

const seedOrders: Order[] = [
  {
    id: 'LV12345',
    dateLabel: '14 Dec 2026',
    createdAt: '2026-12-14T10:30:00.000Z',
    status: 'Delivered',
    items: [
      {
        variantId: 'thumsup-1l',
        productId: 'thums-up',
        name: 'Thums Up',
        pack: '1 L',
        imageKey: 'thumsup-1l',
        quantity: 2,
        price: 700,
        freeWaterBottles: 3,
        tone: '#1D3557',
      },
      {
        variantId: 'sprite-750',
        productId: 'sprite',
        name: 'Sprite',
        pack: '750 ml',
        imageKey: 'sprite-750',
        quantity: 1,
        price: 660,
        tone: '#169C46',
      },
    ],
    subtotal: 2060,
    deliveryCharge: 0,
    total: 2060,
    paymentMethod: 'UPI',
    address: defaultAddresses[0],
    deliverySlot: 'Today, 6 PM - 8 PM',
  },
  {
    id: 'LV12344',
    dateLabel: '12 Dec 2026',
    createdAt: '2026-12-12T15:10:00.000Z',
    status: 'Processing',
    items: [
      {
        variantId: 'coca-cola-1l',
        productId: 'coca-cola',
        name: 'Coca-Cola',
        pack: '1 L',
        imageKey: 'coca-cola-1l',
        quantity: 1,
        price: 700,
        freeWaterBottles: 3,
        tone: '#D71920',
      },
    ],
    subtotal: 700,
    deliveryCharge: 0,
    total: 700,
    paymentMethod: 'COD',
    address: defaultAddresses[0],
    deliverySlot: 'Tomorrow, 10 AM - 12 PM',
  },
];

const DELIVERY_SLOTS = [
  'Today, 6 PM - 8 PM',
  'Tomorrow, 9 AM - 12 PM',
  'Tomorrow, 3 PM - 6 PM',
];

const DEFAULT_DELIVERY_CONFIG: DeliveryConfig = {
  maxDeliveriesPerDay: 25,
  acceptingOrders: true,
  closedSlots: [],
  upiId: '9705567345@ybl',
};

export interface CartEntry {
  variantId: string;
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

interface CartContextValue {
  products: Product[];
  cart: Record<string, number>;
  cartEntries: CartEntry[];
  wishlist: string[];
  cartCount: number;
  freeWaterTotal: number;
  freeGiftType: FreeGiftType;
  freeGiftExtraPack: boolean;
  freeGiftCount: number;
  freeGiftExtraCharge: number;
  freeGiftLabel: string;
  setFreeGiftType: (type: FreeGiftType) => void;
  setFreeGiftExtraPack: (extra: boolean) => void;
  subtotal: number;
  deliveryCharge: number;
  cartTotal: number;
  addresses: DeliveryAddress[];
  selectedAddress: DeliveryAddress;
  deliverySlot: string;
  deliverySlots: string[];
  deliveryConfig: DeliveryConfig;
  todayOrderCount: number;
  isDailyLimitReached: boolean;
  orders: Order[];
  allOrders: Order[];
  getProductCartCount: (product: Product) => number;
  addToCart: (variantId: string, qty?: number) => void;
  removeFromCart: (variantId: string) => void;
  deleteFromCart: (variantId: string) => void;
  toggleWishlist: (productId: string) => void;
  clearCart: () => void;
  addAddress: (address: Omit<DeliveryAddress, 'id'>) => DeliveryAddress;
  updateAddress: (address: DeliveryAddress) => void;
  selectAddress: (address: DeliveryAddress) => void;
  setDeliverySlot: (slot: string) => void;
  updateDeliveryConfig: (nextConfig: DeliveryConfig) => Promise<void>;
  updateCatalogProducts: (nextProducts: Product[]) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  verifyOrderPayment: (orderId: string, verified: boolean) => Promise<void>;
  placeOrder: (paymentMethod: PaymentMethodType, upiRef?: string) => Promise<Order>;
  reorderItems: (order: Order) => void;
  latestAlertOrder: Order | null;
  dismissAlertOrder: () => void;
  retailerStatusAlert: Order | null;
  dismissRetailerStatusAlert: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { uid, isAdmin, retailer } = useAuth();
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [freeGiftType, setFreeGiftType] = useState<FreeGiftType>('water');
  const [freeGiftExtraPack, setFreeGiftExtraPack] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [addresses, setAddresses] = useState<DeliveryAddress[]>(defaultAddresses);
  const [selectedAddress, setSelectedAddress] = useState<DeliveryAddress>(defaultAddresses[0]);
  const [deliverySlot, setDeliverySlot] = useState<string>(DELIVERY_SLOTS[0]);
  const [deliveryConfig, setDeliveryConfig] = useState<DeliveryConfig>(DEFAULT_DELIVERY_CONFIG);
  const [orders, setOrders] = useState<Order[]>(isFirebaseConfigured ? [] : seedOrders);
  const [allOrders, setAllOrders] = useState<Order[]>(isFirebaseConfigured ? [] : seedOrders);
  const [latestAlertOrder, setLatestAlertOrder] = useState<Order | null>(null);
  const [retailerStatusAlert, setRetailerStatusAlert] = useState<Order | null>(null);
  const seenAdminOrderIdsRef = useRef<Set<string>>(new Set());
  const adminInitializedRef = useRef(false);
  const retailerStatusesRef = useRef<Map<string, OrderStatus>>(new Map());
  const retailerInitializedRef = useRef(false);

  useEffect(() => {
    const unsubProducts = subscribeProducts((liveProducts) => {
      setProducts(liveProducts);
    });
    const unsubCatalog = subscribeCatalog((liveCatalog) => {
      setProducts(liveCatalog);
    });
    return () => {
      unsubProducts();
      unsubCatalog();
    };
  }, []);

  useEffect(() => {
    return subscribeDeliveryConfig((liveConfig) => {
      setDeliveryConfig({
        maxDeliveriesPerDay: liveConfig.maxDeliveriesPerDay ?? 25,
        acceptingOrders: liveConfig.acceptingOrders ?? true,
        closedSlots: liveConfig.closedSlots ?? [],
        upiId: liveConfig.upiId ?? '9705567345@ybl',
      });
    });
  }, []);

  useEffect(() => {
    if (!uid) {
      setCart({});
      setAddresses(defaultAddresses);
      setSelectedAddress(defaultAddresses[0]);
      setOrders(isFirebaseConfigured ? [] : seedOrders);
      setAllOrders(isFirebaseConfigured ? [] : seedOrders);
      setLatestAlertOrder(null);
      setRetailerStatusAlert(null);
      seenAdminOrderIdsRef.current.clear();
      adminInitializedRef.current = false;
      retailerStatusesRef.current.clear();
      retailerInitializedRef.current = false;
      return;
    }

    setCart({});
    setOrders([]);
    getRetailerAddresses(uid)
      .then((list) => {
        if (list.length > 0) {
          setAddresses(list);
          setSelectedAddress(list[0]);
        }
      })
      .catch(() => {});

    const unsubRetailer = subscribeRetailerOrders(uid, (liveOrders) => {
      setOrders(liveOrders);
      if (!retailerInitializedRef.current) {
        retailerInitializedRef.current = true;
        retailerStatusesRef.current.clear();
        for (const o of liveOrders) {
          retailerStatusesRef.current.set(o.id, o.status);
        }
        return;
      }
      let changedOrder: Order | null = null;
      for (const o of liveOrders) {
        const prev = retailerStatusesRef.current.get(o.id);
        if (prev && prev !== o.status) {
          changedOrder = o;
        }
        retailerStatusesRef.current.set(o.id, o.status);
      }
      if (changedOrder) {
        setRetailerStatusAlert(changedOrder);
      }
    });

    const unsubAdmin = isAdmin
      ? subscribeAllOrders((liveAll) => {
          setAllOrders(liveAll);
          if (!adminInitializedRef.current) {
            adminInitializedRef.current = true;
            for (const o of liveAll) {
              seenAdminOrderIdsRef.current.add(o.id);
            }
            const newestPending = liveAll.find((o) => o.status === 'Order Placed');
            if (newestPending) {
              setLatestAlertOrder(newestPending);
            }
            return;
          }
          const incoming = liveAll.find(
            (o) => o.status === 'Order Placed' && !seenAdminOrderIdsRef.current.has(o.id),
          );
          for (const o of liveAll) {
            seenAdminOrderIdsRef.current.add(o.id);
          }
          if (incoming) {
            setLatestAlertOrder(incoming);
          }
        })
      : () => {};

    return () => {
      unsubRetailer();
      unsubAdmin();
    };
  }, [uid, isAdmin]);

  const cartEntries = useMemo<CartEntry[]>(() => {
    const entries: CartEntry[] = [];
    for (const product of products) {
      for (const variant of product.variants) {
        const qty = cart[variant.id] ?? 0;
        if (qty > 0) {
          entries.push({ variantId: variant.id, product, variant, quantity: qty });
        }
      }
    }
    return entries;
  }, [cart, products]);

  const cartCount = useMemo(
    () => Object.values(cart).reduce((total, quantity) => total + quantity, 0),
    [cart],
  );

  const subtotal = useMemo(
    () => cartEntries.reduce((total, entry) => total + entry.quantity * entry.variant.price, 0),
    [cartEntries],
  );

  const freeWaterTotal = useMemo(
    () =>
      cartEntries.reduce(
        (total, entry) => total + entry.quantity * (entry.variant.freeWaterBottles ?? 0),
        0,
      ),
    [cartEntries],
  );

  const giftInfo = useMemo(() => {
    if (freeWaterTotal <= 0) {
      return { count: 0, extraCharge: 0, label: '' };
    }
    if (freeGiftType === 'water') {
      return {
        count: freeWaterTotal,
        extraCharge: 0,
        label: `${freeWaterTotal} Kinley Water ${freeWaterTotal === 1 ? 'Bottle' : 'Bottles'} (Free)`,
      };
    }
    const conv = calculateTetraConversion(freeWaterTotal);
    const useExtra = freeGiftExtraPack && conv.extraPacks > conv.basePacks;
    const count = useExtra ? conv.extraPacks : conv.basePacks;
    const extraCharge = useExtra ? conv.extraPackCharge : 0;
    const brandName = freeGiftType === 'tetra_maaza' ? 'Maaza Tetra' : 'Minute Maid Apple Tetra';
    const suffix = extraCharge > 0 ? ` (+₹${extraCharge})` : ' (Free)';
    return {
      count,
      extraCharge,
      label: `${count} ${brandName} ${count === 1 ? 'Pack' : 'Packs'}${suffix}`,
    };
  }, [freeWaterTotal, freeGiftType, freeGiftExtraPack]);

  const deliveryCharge = 0;
  const cartTotal = subtotal + deliveryCharge + giftInfo.extraCharge;

  function getProductCartCount(product: Product): number {
    return product.variants.reduce((sum, v) => sum + (cart[v.id] ?? 0), 0);
  }

  function addToCart(variantId: string, qty = 1) {
    setCart((current) => ({ ...current, [variantId]: (current[variantId] ?? 0) + qty }));
  }

  function removeFromCart(variantId: string) {
    setCart((current) => {
      const nextQuantity = (current[variantId] ?? 0) - 1;
      const next = { ...current };
      if (nextQuantity <= 0) delete next[variantId];
      else next[variantId] = nextQuantity;
      return next;
    });
  }

  function deleteFromCart(variantId: string) {
    setCart((current) => {
      const next = { ...current };
      delete next[variantId];
      return next;
    });
  }

  function toggleWishlist(productId: string) {
    setWishlist((current) =>
      current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId],
    );
  }

  function clearCart() {
    setCart({});
  }

  function addAddress(address: Omit<DeliveryAddress, 'id'>): DeliveryAddress {
    const newAddress: DeliveryAddress = { ...address, id: `addr-${Date.now()}` };
    setAddresses((current) => [...current, newAddress]);
    setSelectedAddress(newAddress);
    if (uid) {
      saveRetailerAddress(uid, newAddress).catch(() => {});
    }
    return newAddress;
  }

  function updateAddress(updated: DeliveryAddress) {
    setAddresses((current) => current.map((a) => (a.id === updated.id ? updated : a)));
    if (selectedAddress.id === updated.id) {
      setSelectedAddress(updated);
    }
    if (uid) {
      saveRetailerAddress(uid, updated).catch(() => {});
    }
  }

  function selectAddress(address: DeliveryAddress) {
    setSelectedAddress(address);
  }

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayOrderCount = useMemo(() => {
    const source = isAdmin ? allOrders : orders;
    return source.filter((o) => o.createdAt.slice(0, 10) === todayKey).length;
  }, [allOrders, isAdmin, orders, todayKey]);

  const isDailyLimitReached =
    !deliveryConfig.acceptingOrders ||
    todayOrderCount >= deliveryConfig.maxDeliveriesPerDay;

  async function updateDeliveryConfig(nextConfig: DeliveryConfig) {
    setDeliveryConfig(nextConfig);
    await saveDeliveryConfig(nextConfig);
  }

  async function updateCatalogProducts(nextProducts: Product[]) {
    setProducts(nextProducts);
    await saveCatalogToFirestore(nextProducts);
  }

  async function updateOrderStatus(orderId: string, status: OrderStatus) {
    const targetOrder = allOrders.find((o) => o.id === orderId);
    setAllOrders((current) =>
      current.map((o) => (o.id === orderId ? { ...o, status } : o)),
    );
    setOrders((current) =>
      current.map((o) => (o.id === orderId ? { ...o, status } : o)),
    );
    await updateOrderStatusInFirestore(orderId, status);

    if (targetOrder?.retailerId) {
      const statusTitle =
        status === 'Processing'
          ? '📦 Order Accepted (Processing)'
          : status === 'Out for Delivery'
            ? '🚚 Out for Delivery'
            : status === 'Delivered'
              ? '✅ Order Delivered'
              : `Order ${status}`;
      const statusBody =
        status === 'Processing'
          ? `LV Agencies accepted your order for ${targetOrder.address.shopName} and is packing your cases.`
          : status === 'Out for Delivery'
            ? `Your beverage stock for ${targetOrder.address.shopName} is on the way!`
            : status === 'Delivered'
              ? `Your order for ${targetOrder.address.shopName} has been delivered.`
              : `Order status updated to ${status}.`;
      getRetailerPushToken(targetOrder.retailerId)
        .then((token) => {
          if (token) {
            return sendExpoPushNotifications([token], statusTitle, statusBody, { orderId });
          }
          return undefined;
        })
        .catch(() => {});
    }
  }

  async function verifyOrderPayment(orderId: string, verified: boolean) {
    setAllOrders((current) =>
      current.map((o) => (o.id === orderId ? { ...o, paymentVerified: verified } : o)),
    );
    setOrders((current) =>
      current.map((o) => (o.id === orderId ? { ...o, paymentVerified: verified } : o)),
    );
    await verifyOrderPaymentInFirestore(orderId, verified);
  }

  async function placeOrder(
    paymentMethod: PaymentMethodType,
    upiRef?: string,
  ): Promise<Order> {
    const items: OrderItem[] = cartEntries.map((entry) => {
      const base: OrderItem = {
        variantId: entry.variantId,
        productId: entry.product.id,
        name: entry.product.name,
        pack: entry.variant.label,
        imageKey: entry.variant.imageKey,
        quantity: entry.quantity,
        price: entry.variant.price,
        tone: entry.product.tone,
      };
      if (entry.variant.freeWaterBottles !== undefined) {
        base.freeWaterBottles = entry.variant.freeWaterBottles;
      }
      return base;
    });

    const orderNum = Date.now().toString().slice(-6);
    const now = new Date();
    const newOrder: Order = {
      id: `LV${orderNum}`,
      dateLabel: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      timeLabel: now.toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
      createdAt: now.toISOString(),
      status: 'Order Placed',
      retailerName: retailer?.fullName,
      retailerShopType: retailer?.shopType,
      retailerVillage: retailer?.shopAddress || selectedAddress.addressLine,
      items,
      subtotal,
      deliveryCharge,
      total: cartTotal,
      ...(freeWaterTotal > 0
        ? {
            freeGiftType,
            freeGiftCount: giftInfo.count,
            freeGiftExtraCharge: giftInfo.extraCharge,
            freeGiftLabel: giftInfo.label,
          }
        : {}),
      paymentMethod,
      ...(upiRef?.trim() ? { upiRef: upiRef.trim(), paymentVerified: false } : {}),
      address: selectedAddress,
      ...(selectedAddress.location ?? retailer?.location
        ? { location: selectedAddress.location ?? retailer?.location }
        : {}),
      deliverySlot,
    };

    if (uid) {
      await saveOrderToFirestore(uid, newOrder);
      const totalCases = items.reduce((sum, i) => sum + i.quantity, 0);
      const who = newOrder.retailerName ? `${newOrder.retailerName} • ` : '';
      const village = newOrder.retailerVillage || selectedAddress.addressLine;
      getAdminPushTokens()
        .then((tokens) => {
          console.log('[Push] Admin tokens from Firestore:', tokens.length);
          return sendExpoPushNotifications(
            tokens,
            `🔔 New Order: ${selectedAddress.shopName}`,
            `${who}📍 ${village} • ${newOrder.timeLabel} • ${totalCases} ${
              totalCases === 1 ? 'case' : 'cases'
            } (₹${cartTotal})`,
            { orderId: newOrder.id },
          );
        })
        .catch((err) => {
          console.warn('[Push] Failed to fetch/send admin push:', err);
        });
    }
    setOrders((current) =>
      current.some((o) => o.id === newOrder.id) ? current : [newOrder, ...current],
    );
    setAllOrders((current) =>
      current.some((o) => o.id === newOrder.id) ? current : [newOrder, ...current],
    );
    clearCart();
    return newOrder;
  }

  function reorderItems(order: Order) {
    const nextCart: Record<string, number> = { ...cart };
    for (const item of order.items) {
      nextCart[item.variantId] = (nextCart[item.variantId] ?? 0) + item.quantity;
    }
    setCart(nextCart);
  }

  return (
    <CartContext.Provider
      value={{
        products,
        cart,
        cartEntries,
        wishlist,
        cartCount,
        freeWaterTotal,
        freeGiftType,
        freeGiftExtraPack,
        freeGiftCount: giftInfo.count,
        freeGiftExtraCharge: giftInfo.extraCharge,
        freeGiftLabel: giftInfo.label,
        setFreeGiftType,
        setFreeGiftExtraPack,
        subtotal,
        deliveryCharge,
        cartTotal,
        addresses,
        selectedAddress,
        deliverySlot,
        deliverySlots: DELIVERY_SLOTS,
        deliveryConfig,
        todayOrderCount,
        isDailyLimitReached,
        orders,
        allOrders,
        getProductCartCount,
        addToCart,
        removeFromCart,
        deleteFromCart,
        toggleWishlist,
        clearCart,
        addAddress,
        updateAddress,
        selectAddress,
        setDeliverySlot,
        updateDeliveryConfig,
        updateCatalogProducts,
        updateOrderStatus,
        verifyOrderPayment,
        placeOrder,
        reorderItems,
        latestAlertOrder,
        dismissAlertOrder: () => setLatestAlertOrder(null),
        retailerStatusAlert,
        dismissRetailerStatusAlert: () => setRetailerStatusAlert(null),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
