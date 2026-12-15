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

export interface Order {
  id: string;
  retailerId?: string;
  dateLabel: string;
  timeLabel?: string;
  createdAt: string;
  status: OrderStatus;
  retailerName?: string;
  retailerVillage?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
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
