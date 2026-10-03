import { API_BASE_URL } from '@/services/auth';
import type { InventoryItem, InventoryVariant } from '@/services/inventory';

export interface AddressInput {
  city: string;
  state: string;
  pincode: string;
  flatnumber: number;
  latitude: number;
  longitude: number;
}

export interface ServerAddress {
  id: string;
  city: string;
  state: string;
  pincode: string;
  latitude: string | number;
  longitude: string | number;
  flatnumber: string | number;
  customerid: string | null;
  shopkeeperid: string | null;
}

export interface ServerCartItem {
  id?: string;
  itemId?: string;
  variantId?: string;
  quantity?: number;
  item?: Partial<InventoryItem> | null;
  variant?: Partial<InventoryVariant> | null;
}

export interface ServerCart {
  id: string;
  coupon: unknown | null;
  freeShippingCoupon: unknown | null;
  items: ServerCartItem[];
  subtotal: number;
  discount: number;
  shippingCharge: number;
  platformFee: number;
  total: number;
  isFreeShipping: boolean;
  amountNeededForFreeShipping: number;
  itemCount: number;
}

export interface ServerCheckoutResult {
  success: true;
  type: 'ONLINE' | 'COD' | string;
  razorpayOrder?: {
    id: string;
    amount: number;
    currency: string;
    status: string;
  };
  razorpayKeyId?: string;
  orderId?: string;
  order?: { id?: string };
  message?: string;
}

async function parseResponse<T>(response: Response, key: string, fallback: string): Promise<T> {
  const result = await response.json().catch(() => null) as (Record<string, unknown> & {
    success?: boolean;
    message?: string;
    error?: string;
  }) | null;
  if (!response.ok || !result?.success || !(key in result)) {
    throw new Error(result?.message || result?.error || fallback);
  }
  return result[key] as T;
}

export async function getAddresses(token: string): Promise<ServerAddress[]> {
  const response = await fetch(`${API_BASE_URL}/user/address/all`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseResponse<ServerAddress[]>(response, 'addresses', 'Unable to load your addresses.');
}

export async function addServerAddress(token: string, address: AddressInput): Promise<ServerAddress> {
  const response = await fetch(`${API_BASE_URL}/user/address/add`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(address),
  });
  return parseResponse<ServerAddress>(response, 'address', 'Unable to save this address.');
}

export async function getServerCart(token: string): Promise<ServerCart> {
  const response = await fetch(`${API_BASE_URL}/user/cart`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseResponse<ServerCart>(response, 'cart', 'Unable to load your cart.');
}

export async function addServerCartItem(token: string, itemId: string, variantId: string, quantity: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/user/cart/items`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ itemId, variantId, quantity }),
  });
  await parseResponse<unknown>(response, 'success', 'Unable to add this product to your cart.');
}

export async function updateServerCartItem(token: string, variantId: string, quantity: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/user/cart/items/${encodeURIComponent(variantId)}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity }),
  });
  await parseResponse<unknown>(response, 'success', 'Unable to update this cart item.');
}

export async function deleteServerCartItem(token: string, variantId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/user/cart/items/${encodeURIComponent(variantId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseResponse<unknown>(response, 'success', 'Unable to remove this cart item.');
}

export async function clearServerCart(token: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/user/cart/clear`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseResponse<unknown>(response, 'success', 'Unable to clear your cart.');
}

export async function checkoutServerCart(token: string, addressId: string, paymentType: 'ONLINE' | 'COD'): Promise<ServerCheckoutResult> {
  const response = await fetch(`${API_BASE_URL}/user/cart/checkout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ addressId, paymentType }),
  });
  const result = await response.json().catch(() => null) as (ServerCheckoutResult & { error?: string }) | null;
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || result?.error || 'Unable to start checkout. Please try again.');
  }
  return result;
}