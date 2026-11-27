import { API_BASE_URL } from '@/services/auth';
import type { InventoryItem, InventoryVariant } from '@/services/inventory';

export const MINIMUM_CART_SUBTOTAL = 1000;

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
  productId?: string;
  variantId?: string;
  quantity?: number;
  imageUrl?: string | null;
  productName?: string;
  itemName?: string;
  title?: string;
  name?: string;
  item?: (Partial<InventoryItem> & { name?: string }) | null;
  product?: (Partial<InventoryItem> & { name?: string }) | null;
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

export function getServerCartItemCount(cart: Pick<ServerCart, 'items'> | null | undefined): number {
  return cart?.items.reduce((count, item) => count + Math.max(0, Number(item.quantity ?? 1) || 0), 0) ?? 0;
}

export interface OrderSummaryVariant {
  id?: string;
  name?: string;
  mrp?: string;
  images?: string[];
  averageRating?: number | null;
  totalReviews?: number;
}

export interface OrderSummaryItem {
  item?: Partial<InventoryItem> | null;
  variant?: OrderSummaryVariant | null;
  isRatedByMe?: boolean;
  myRating?: number | null;
  averageRating?: number | null;
}

export interface ServerOrderSummary {
  id: string;
  paymentType: string;
  grandTotal: string | number;
  status: string;
  createdAt: string;
  shopkeeper?: { shopname?: string } | null;
  orderItems: OrderSummaryItem[];
}

export interface ServerOrderDetailItem {
  id?: string;
  orderId?: string;
  productId?: string;
  variantId?: string;
  productName?: string;
  variantName?: string;
  sku?: string;
  quantity?: number;
  mrp?: string | number;
  sellingPrice?: string | number;
  discount?: string | number;
  total?: string | number;
  imageUrl?: string | null;
  itemId?: string;
  item?: Partial<InventoryItem> | null;
  variant?: Partial<InventoryVariant> | null;
}

export interface ServerOrderDetail {
  id: string;
  customerId: string;
  shopkeeperId: string;
  paymentType: string;
  discountAmount: string | number;
  shippingCharge: string | number;
  platformFee: string | number;
  taxAmount: string | number;
  rewardDiscount: string | number;
  grandTotal: string | number;
  couponId?: string | null;
  couponCode?: string | null;
  rewardPointsUsed?: number;
  notes?: string | null;
  cancelledAt?: string | null;
  cancelReason?: string | null;
  status: string;
  deliveryAddressId?: string | null;
  createdAt: string;
  updatedAt: string;
  orderItems: ServerOrderDetailItem[];
  shopkeeper?: { shopname?: string } | null;
  deliveryAddress?: Partial<ServerAddress> | null;
}

export interface ServerCheckoutResult {
  success: true;
  type: 'ONLINE' | 'COD';
  razorpayOrder?: {
    id: string;
    amount: number;
    currency: string;
    status: string;
  };
  razorpayKeyId?: string;
  orderId?: string;
  order?: { id?: string; grandTotal?: string | number };
  message?: string;
}

export interface CheckoutPaymentDetails {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface CheckoutVerificationResult {
  success: true;
  orderId?: string;
  order?: { id?: string; grandTotal?: string | number };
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

export async function updateServerAddress(token: string, addressId: string, address: AddressInput): Promise<ServerAddress> {
  const response = await fetch(`${API_BASE_URL}/user/address/update/${encodeURIComponent(addressId)}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(address),
  });
  return parseResponse<ServerAddress>(response, 'address', 'Unable to update this address.');
}

export async function getServerCart(token: string): Promise<ServerCart> {
  const response = await fetch(`${API_BASE_URL}/user/cart`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseResponse<ServerCart>(response, 'cart', 'Unable to load your cart.');
}

export async function getOrders(token: string): Promise<ServerOrderSummary[]> {
  const response = await fetch(`${API_BASE_URL}/user/orders/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseResponse<ServerOrderSummary[]>(response, 'orders', 'Unable to load your orders.');
}

export async function getOrderById(token: string, orderId: string): Promise<ServerOrderDetail> {
  const response = await fetch(`${API_BASE_URL}/user/orders/${encodeURIComponent(orderId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseResponse<ServerOrderDetail>(response, 'order', 'Unable to load this order.');
}

export async function cancelOrder(token: string, orderId: string, reason?: string): Promise<ServerOrderDetail | null> {
  const response = await fetch(`${API_BASE_URL}/user/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(reason ? { reason } : {}),
  });
  const result = await response.json().catch(() => null) as {
    success?: boolean;
    order?: ServerOrderDetail;
    message?: string;
    error?: string;
  } | null;
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || result?.error || 'Unable to cancel this order.');
  }
  return result.order ?? null;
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
  if (result.type !== paymentType) {
    throw new Error('Checkout returned a different payment type. Please try again.');
  }
  if (paymentType === 'ONLINE' && (
    !result.razorpayKeyId
    || !result.razorpayOrder?.id
    || !Number.isFinite(result.razorpayOrder.amount)
    || result.razorpayOrder.amount <= 0
    || !result.razorpayOrder.currency
  )) {
    throw new Error('Checkout did not return valid Razorpay order details.');
  }
  return result;
}

export async function verifyServerCheckout(
  token: string,
  addressId: string,
  payment: CheckoutPaymentDetails,
): Promise<CheckoutVerificationResult> {
  const response = await fetch(`${API_BASE_URL}/user/cart/verify-checkout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ addressId, ...payment }),
  });
  const result = await response.json().catch(() => null) as (CheckoutVerificationResult & { success?: boolean; error?: string }) | null;
  if (!response.ok || result?.success !== true) {
    throw new Error(result?.message || result?.error || 'Payment verification failed. Your order is not confirmed.');
  }
  return result;
}