import { byId, COUPONS } from '@/data/catalog';
import type { AuthCustomer, AuthUser, Gender } from '@/services/auth';
import { signIn as apiSignIn, signUp as apiSignUp, clearStoredSession, readOnboarded, readStoredSession, saveOnboarded, saveSession } from '@/services/auth';
import type { AddressInput, ServerAddress } from '@/services/commerce';
import { addServerAddress, getAddresses, updateServerAddress } from '@/services/commerce';
import { addWishlistItem, getWishlist, moveWishlistItemToCart, removeWishlistItem } from '@/services/wishlist';
import type { ServerWishlistItem } from '@/services/wishlist';
import type { Address, AppNotification, CartItem, Order, OrderStatus, PaymentMethod } from '@/types';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

type NewAddress = AddressInput;

function toAppAddress(address: ServerAddress, user: AuthUser | null): Address {
  return {
    id: address.id,
    label: 'Home',
    name: user?.name ?? 'Delivery address',
    phone: user?.phone ?? '',
    line: `Flat ${address.flatnumber}`,
    area: [address.city, address.state].filter(Boolean).join(', '),
    pincode: address.pincode,
  };
}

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
  user: AuthUser | null;
  customer: AuthCustomer | null;
  token: string | null;
  location: string;
  cart: CartItem[];
  totals: { itemCount: number; subtotal: number; mrpTotal: number; couponDiscount: number; deliveryFee: number; total: number; savings: number };
  couponCode: string;
  addresses: Address[];
  addressesLoading: boolean;
  addressesError: string | null;
  selectedAddressId: string | null;
  wishlist: string[];
  wishlistItems: ServerWishlistItem[];
  recentlyViewed: string[];
  orders: Order[];
  notifications: AppNotification[];
  completeOnboarding: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (details: { email: string; password: string; name: string; gender: Gender; phone: string; dateOfBirth?: string }) => Promise<void>;
  logout: () => void;
  addToCart: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  toggleWishlist: (productId: string, variantId?: string) => Promise<void>;
  moveWishlistToCart: (productId: string, variantId: string) => Promise<void>;
  viewProduct: (productId: string) => void;
  applyCoupon: (code: string | null) => boolean;
  selectAddress: (id: string) => void;
  addAddress: (address: NewAddress) => Promise<void>;
  updateAddress: (id: string, address: NewAddress) => Promise<void>;
  refreshAddresses: () => Promise<void>;
  placeOrder: (payment: PaymentMethod) => string | null;
  markAllRead: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [onboarded, setOnboarded] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [customer, setCustomer] = useState<AuthCustomer | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [addressesError, setAddressesError] = useState<string | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [wishlistItems, setWishlistItems] = useState<ServerWishlistItem[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([readStoredSession(), readOnboarded()])
      .then(([session, onboarded]) => {
        if (!active) return;
        setOnboarded(onboarded);
        if (!session) {
          setToken(null);
          setUser(null);
          setCustomer(null);
          return;
        }
        setToken(session.token);
        setUser(session.user);
        setCustomer(session.customer ?? null);
      })
      .catch(() => {
        if (!active) return;
        setToken(null);
        setUser(null);
        setCustomer(null);
      })
      .finally(() => { if (active) setHydrated(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!token) {
      setAddresses([]);
      setSelectedAddressId(null);
      setAddressesError(null);
      setAddressesLoading(false);
      return;
    }
    let active = true;
    setAddressesLoading(true);
    setAddressesError(null);
    getAddresses(token)
      .then(serverAddresses => {
        if (!active) return;
        const next = serverAddresses.map(address => toAppAddress(address, user));
        setAddresses(next);
        setSelectedAddressId(current => next.some(address => address.id === current) ? current : next[0]?.id ?? null);
      })
      .catch(error => { if (active) setAddressesError(error instanceof Error ? error.message : 'Unable to load addresses.'); })
      .finally(() => { if (active) setAddressesLoading(false); });
    return () => { active = false; };
  }, [hydrated, token, user]);

  useEffect(() => {
    if (!hydrated) return;
    if (!token) {
      setWishlistItems([]);
      return;
    }
    getWishlist(token)
      .then(items => {
        setWishlistItems(items);
        setWishlist([...new Set(items.map(item => item.productId ?? item.item?.id).filter((id): id is string => Boolean(id)))]);
      })
      .catch(() => {
        setWishlistItems([]);
      });
  }, [hydrated, token]);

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

  const establishSession = async (session: Awaited<ReturnType<typeof apiSignIn>>) => {
    await saveSession(session);
    setToken(session.token);
    setUser(session.user);
    setCustomer(session.customer ?? null);
  };

  const signIn = async (email: string, password: string) => {
    await establishSession(await apiSignIn(email, password));
  };

  const signUp = async (details: { email: string; password: string; name: string; gender: Gender; phone: string; dateOfBirth?: string }) => {
    await establishSession(await apiSignUp(details));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setCustomer(null);
    setAddresses([]);
    setSelectedAddressId(null);
    clearStoredSession().catch(() => {});
  };

  const refreshAddresses = async () => {
    if (!token) return;
    setAddressesLoading(true);
    setAddressesError(null);
    try {
      const serverAddresses = await getAddresses(token);
      const next = serverAddresses.map(address => toAppAddress(address, user));
      setAddresses(next);
      setSelectedAddressId(current => next.some(address => address.id === current) ? current : next[0]?.id ?? null);
    } catch (error) {
      setAddressesError(error instanceof Error ? error.message : 'Unable to load addresses.');
      throw error;
    } finally {
      setAddressesLoading(false);
    }
  };

  const addAddress = async (address: NewAddress) => {
    if (!token) throw new Error('Sign in to save a delivery address.');
    const saved = await addServerAddress(token, address);
    const next = toAppAddress(saved, user);
    setAddresses(current => current.some(item => item.id === next.id) ? current : [...current, next]);
    setSelectedAddressId(next.id);
  };

  const updateAddress = async (id: string, address: NewAddress) => {
    if (!token) throw new Error('Sign in to update this delivery address.');
    const saved = await updateServerAddress(token, id, address);
    const next = toAppAddress(saved, user);
    setAddresses(current => current.map(item => item.id === id ? next : item));
  };

  const value: StoreValue = {
    hydrated, onboarded, user, customer, token,
    location: addresses.find(a => a.id === selectedAddressId)?.area ?? 'Select location',
    cart, totals, couponCode, addresses, addressesLoading, addressesError, selectedAddressId, wishlist, wishlistItems, recentlyViewed, orders, notifications,
    completeOnboarding: () => { setOnboarded(true); void saveOnboarded(true); },
    signIn, signUp, logout,
    addToCart, setQty,
    toggleWishlist: async (productId, variantId) => {
      if (!token || !variantId) {
        setWishlist(items => items.includes(productId) ? items.filter(id => id !== productId) : [...items, productId]);
        return;
      }
      const existing = wishlistItems.find(item =>
        (item.productId ?? item.item?.id) === productId
        && (item.variantId ?? item.variant?.id) === variantId,
      );
      if (existing) {
        await removeWishlistItem(token, existing.id, productId, variantId);
      } else {
        await addWishlistItem(token, productId, variantId);
      }
      const updated = await getWishlist(token);
      setWishlistItems(updated);
      setWishlist([...new Set(updated.map(item => item.productId ?? item.item?.id).filter((id): id is string => Boolean(id)))]);
    },
    moveWishlistToCart: async (productId: string, variantId: string) => {
      if (!token) throw new Error('Sign in to move wishlist items to your cart.');
      await moveWishlistItemToCart(token, productId, variantId);
      const updated = await getWishlist(token);
      setWishlistItems(updated);
      setWishlist([...new Set(updated.map(item => item.productId ?? item.item?.id).filter((id): id is string => Boolean(id)))]);
    },
    viewProduct: productId => setRecentlyViewed(items => [productId, ...items.filter(id => id !== productId)].slice(0, 10)),
    applyCoupon: code => { if (!code) { setCouponCode(''); return true; } const valid = COUPONS.some(c => c.code === code.toUpperCase()); if (valid) setCouponCode(code.toUpperCase()); return valid; },
    selectAddress: id => setSelectedAddressId(id),
    addAddress, updateAddress, refreshAddresses,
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
