export type ProductCategory = 'Soft Drinks' | 'Juices' | 'Water' | 'Soda';

export interface ProductVariant {
  id: string;
  label: string;
  imageKey: string;
  price: number;
  freeWaterBottles?: number;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  pack: string;
  category: ProductCategory;
  price: number;
  tone: string;
  imageKey: string;
  variants: ProductVariant[];
  labelColor?: string;
  inStock: boolean;
  active?: boolean;
}

export type ApprovalStatus = 'approved' | 'pending' | 'blocked';

export const DEFAULT_VILLAGES = [
  'Undrajavaram',
  'Palangi',
  'Chivatam',
  'Savaram',
  'Mortha',
  'Velagadurru',
  'Taatiparru',
];

export interface ShopLocation {
  latitude: number;
  longitude: number;
  capturedAt?: string;
}

export interface RetailerProfile {
  uid?: string;
  role?: 'admin' | 'retailer';
  approvalStatus?: ApprovalStatus;
  fullName: string;
  phone: string;
  email?: string;
  shopName: string;
  shopType: string;
  gstNumber?: string;
  village?: string;
  shopAddress: string;
  location?: ShopLocation;
  passwordResetRequestedAt?: string;
}

export interface DeliveryConfig {
  maxDeliveriesPerDay: number;
  acceptingOrders: boolean;
  closedSlots: string[];
  upiId?: string;
}

export interface DeliveryAddress {
  id: string;
  label: string;
  shopName: string;
  addressLine: string;
  pincode: string;
  phone: string;
  location?: ShopLocation;
  isDefault?: boolean;
}

export type OrderStatus = 'Order Placed' | 'Processing' | 'Out for Delivery' | 'Delivered';

export type PaymentMethodType = 'UPI' | 'CARD' | 'NETBANKING' | 'COD';

export interface OrderItem {
  variantId: string;
  productId: string;
  name: string;
  pack: string;
  imageKey: string;
  quantity: number;
  price: number;
  freeWaterBottles?: number;
  tone: string;
}

export type FreeGiftType = 'water' | 'tetra_maaza' | 'tetra_apple';

export const WATER_BOTTLE_VALUE_RS = 13;
export const TETRA_PACK_VALUE_RS = 8;

export function calculateTetraConversion(freeWaterBottles: number): {
  creditRupees: number;
  basePacks: number;
  remainingCredit: number;
  extraPacks: number;
  extraPackCharge: number;
} {
  const creditRupees = Math.max(0, freeWaterBottles) * WATER_BOTTLE_VALUE_RS;
  const basePacks = Math.floor(creditRupees / TETRA_PACK_VALUE_RS);
  const remainingCredit = creditRupees - basePacks * TETRA_PACK_VALUE_RS;
  const extraPacks = Math.ceil(creditRupees / TETRA_PACK_VALUE_RS);
  const extraPackCharge = Math.max(0, extraPacks * TETRA_PACK_VALUE_RS - creditRupees);
  return { creditRupees, basePacks, remainingCredit, extraPacks, extraPackCharge };
}

export interface Order {
  id: string;
  retailerId?: string;
  dateLabel: string;
  timeLabel?: string;
  createdAt: string;
  status: OrderStatus;
  retailerName?: string;
  retailerShopType?: string;
  retailerVillage?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  freeGiftType?: FreeGiftType;
  freeGiftCount?: number;
  freeGiftExtraCharge?: number;
  freeGiftLabel?: string;
  paymentMethod: PaymentMethodType;
  upiRef?: string;
  paymentVerified?: boolean;
  address: DeliveryAddress;
  location?: ShopLocation;
  deliverySlot: string;
}

export function formatPrice(amount: number): string {
  return amount > 0 ? `₹${amount}` : 'Price TBD';
}

export function formatOrderReceiptText(order: Order): string {
  const lines: string[] = [
    `*LAKSHMI VENKATESWARA AGENCIES*`,
    `Order #${order.id} • ${order.dateLabel}${order.timeLabel ? ` (${order.timeLabel})` : ''}`,
    `Shop: ${order.address.shopName}`,
    `Address: ${order.address.addressLine}`,
    `Status: ${order.status}`,
    ``,
    `*Items:*`,
    ...order.items.map(
      (i) => `• ${i.name} (${i.pack}) × ${i.quantity} = ${formatPrice(i.price * i.quantity)}`,
    ),
  ];
  if (order.freeGiftLabel) {
    lines.push(`🎁 Complimentary: ${order.freeGiftLabel}`);
  }
  lines.push(
    ``,
    `*Total:* ${formatPrice(order.total)} (${order.paymentMethod}${order.upiRef ? ` • UTR: ${order.upiRef}` : ''})`,
    `Slot: ${order.deliverySlot}`,
  );
  return lines.join('\n');
}
