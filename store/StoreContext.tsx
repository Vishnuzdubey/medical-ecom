import React, { createContext, useContext, useMemo, useState } from 'react';
import { byId, COUPONS } from '@/data/catalog';
import type { Address, AppNotification, CartItem, Order, OrderStatus, PaymentMethod } from '@/types';

type User = { name: string; phone: string };
type NewAddress = Omit<Address, 'id'>;

export const ORDER_STEPS: { key: OrderStatus; label: string; sub: string }[] = [
  { key: 'placed', label: 'Order placed', sub: 'We have received your order' },
  { key: 'packed', label: 'Packed', sub: 'Your items are packed with care' },
  { key: 'out', label: 'Out for delivery', sub: 'Your order is on the way' },
  { key: 'delivered', label: 'Delivered', sub: 'Enjoy your fresh essentials' },
];

export const orderStatus = (order: Order): OrderStatus => {
  const age = Date.now() - order.placedAt;
  if (age >= 60 * 60 * 1000) return 'delivered';
  if (age >= 20 * 60 * 1000) return 'out';
  if (age >= 5 * 60 * 1000) return 'packed';
  return 'placed';
};

type StoreValue = {
  hydrated: boolean;
  onboarded: boolean;
  user: User | null;
  location: string;
  cart: CartItem[];
  totals: { itemCount: number; subtotal: number; mrpTotal: number; couponDiscount: number; deliveryFee: number; total: number; savings: number };
  couponCode: string;
  addresses: Address[];
  selectedAddressId: string | null;
  wishlist: string[];
  recentlyViewed: string[];
  orders: Order[];
  notifications: AppNotification[];
  completeOnboarding: () => void;
  login: (name: string, phone: string) => void;
  logout: () => void;
  addToCart: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  toggleWishlist: (productId: string) => void;
  viewProduct: (productId: string) => void;
  applyCoupon: (code: string | null) => boolean;
  selectAddress: (id: string) => void;
  addAddress: (address: NewAddress) => void;
  deleteAddress: (id: string) => void;
  placeOrder: (payment: PaymentMethod) => string | null;
  markAllRead: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [onboarded, setOnboarded] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const totals = useMemo(() => {
    let itemCount = 0;
    let subtotal = 0;
    let mrpTotal = 0;
    for (const item of cart) {
      const product = byId(item.productId);
      if (!product) continue;
      itemCount += item.qty;
      subtotal += product.price * item.qty;
      mrpTotal += product.mrp * item.qty;
    }
    const coupon = COUPONS.find(c => c.code === couponCode && subtotal >= c.min);
    const couponDiscount = coupon?.type === 'flat' ? coupon.value : coupon?.type === 'percent' ? Math.min(subtotal * coupon.value / 100, coupon.max ?? Infinity) : 0;
    const deliveryFee = itemCount === 0 || subtotal >= 499 || coupon?.type === 'freeship' ? 0 : 29;
    return { itemCount, subtotal, mrpTotal, couponDiscount, deliveryFee, total: Math.max(0, subtotal - couponDiscount + deliveryFee), savings: Math.max(0, mrpTotal - subtotal + couponDiscount) };
  }, [cart, couponCode]);

  const addToCart = (productId: string) => setCart(items => {
    const existing = items.find(item => item.productId === productId);
    if (existing) return items.map(item => item.productId === productId ? { ...item, qty: item.qty + 1 } : item);
    return [...items, { productId, qty: 1 }];
  });

  const setQty = (productId: string, qty: number) => setCart(items => qty > 0
    ? items.map(item => item.productId === productId ? { ...item, qty } : item)
    : items.filter(item => item.productId !== productId));

  const placeOrder = (payment: PaymentMethod) => {
    if (!cart.length || !selectedAddressId) return null;
    const order: Order = {
      id: `GK${Date.now().toString().slice(-6)}`, items: cart, subtotal: totals.subtotal,
      discount: totals.mrpTotal - totals.subtotal + totals.couponDiscount, deliveryFee: totals.deliveryFee,
      total: totals.total, addressId: selectedAddressId, payment, placedAt: Date.now(),
    };
    setOrders(current => [order, ...current]);
    setCart([]);
    setCouponCode('');
    return order.id;
  };

  const value: StoreValue = {
    hydrated: true, onboarded, user,
    location: addresses.find(a => a.id === selectedAddressId)?.area ?? 'Select location',
    cart, totals, couponCode, addresses, selectedAddressId, wishlist, recentlyViewed, orders, notifications,
    completeOnboarding: () => setOnboarded(true),
    login: (name, phone) => setUser({ name, phone }),
    logout: () => setUser(null),
    addToCart, setQty,
    toggleWishlist: productId => setWishlist(items => items.includes(productId) ? items.filter(id => id !== productId) : [...items, productId]),
    viewProduct: productId => setRecentlyViewed(items => [productId, ...items.filter(id => id !== productId)].slice(0, 10)),
    applyCoupon: code => { if (!code) { setCouponCode(''); return true; } const valid = COUPONS.some(c => c.code === code.toUpperCase()); if (valid) setCouponCode(code.toUpperCase()); return valid; },
    selectAddress: id => setSelectedAddressId(id),
    addAddress: address => setAddresses(current => {
      const next = { ...address, id: `addr-${Date.now()}` };
      if (!selectedAddressId) setSelectedAddressId(next.id);
      return [...current, next];
    }),
    deleteAddress: id => { setAddresses(current => current.filter(address => address.id !== id)); if (selectedAddressId === id) setSelectedAddressId(null); },
    placeOrder,
    markAllRead: () => setNotifications(items => items.map(item => ({ ...item, read: true }))),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside StoreProvider');
  return context;
}
