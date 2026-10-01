import type { LucideIcon } from 'lucide-react-native';

export type CategoryId =
  | 'grocery' | 'snacks' | 'oil-ghee' | 'rice-flour' | 'spices'
  | 'tea-coffee' | 'dairy' | 'beverages' | 'cleaning' | 'personal-care'
  | 'baby' | 'stationery' | 'home-kitchen' | 'pet' | 'packaged';

export interface Category {
  id: CategoryId;
  name: string;
  icon: LucideIcon;
  tint: string;
  soft: string;
}

export type ProductTag = 'bestseller' | 'deal' | 'new';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: CategoryId;
  size: string;
  price: number;
  mrp: number;
  rating: number;
  reviews: number;
  icon: LucideIcon;
  tint: string;
  soft: string;
  quick: boolean;
  tags: ProductTag[];
  desc: string;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface Address {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  name: string;
  phone: string;
  line: string;
  area: string;
  pincode: string;
}

export type PaymentMethod = 'upi' | 'card' | 'cod';

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  addressId: string;
  payment: PaymentMethod;
  placedAt: number;
}

export type OrderStatus = 'placed' | 'packed' | 'out' | 'delivered';

export interface Coupon {
  code: string;
  label: string;
  desc: string;
  type: 'flat' | 'percent' | 'freeship';
  value: number;
  min: number;
  max?: number;
}

export type NotificationKind = 'order' | 'offer' | 'info';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  time: number;
  read: boolean;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  mrpTotal: number;
  couponDiscount: number;
  deliveryFee: number;
  total: number;
  savings: number;
}
