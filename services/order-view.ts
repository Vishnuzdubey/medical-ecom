import C from '@/constants/colors';
import type { OrderSummaryItem, ServerOrderDetail, ServerOrderDetailItem } from '@/services/commerce';

export interface OrderStatusMeta {
  label: string;
  color: string;
  soft: string;
}

const STATUS_META: Record<string, OrderStatusMeta> = {
  PENDING: { label: 'Pending', color: C.gold, soft: C.goldSoft },
  CONFIRMED: { label: 'Confirmed', color: C.blue, soft: C.blueSoft },
  PROCESSING: { label: 'Processing', color: C.blue, soft: C.blueSoft },
  PACKED: { label: 'Packed', color: C.gold, soft: C.goldSoft },
  SHIPPED: { label: 'Shipped', color: C.accent, soft: C.accentSoft },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', color: C.accent, soft: C.accentSoft },
  DELIVERED: { label: 'Delivered', color: C.primary, soft: C.primarySoft },
  CANCELLED: { label: 'Cancelled', color: C.danger, soft: C.dangerSoft },
  RETURNED: { label: 'Returned', color: C.danger, soft: C.dangerSoft },
  REFUNDED: { label: 'Refunded', color: C.sub, soft: C.line },
};

export const ORDER_STATUS_STEPS = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'] as const;

export function orderStatusMeta(status?: string | null): OrderStatusMeta {
  const key = (status ?? '').toUpperCase();
  return STATUS_META[key] ?? { label: key ? key.replace(/_/g, ' ').toLowerCase().replace(/^\w/, c => c.toUpperCase()) : 'Processing', color: C.sub, soft: C.line };
}

export function isOrderCancelled(status?: string | null): boolean {
  const key = (status ?? '').toUpperCase();
  return key === 'CANCELLED' || key === 'RETURNED' || key === 'REFUNDED';
}

export function orderStepIndex(status?: string | null): number {
  const key = (status ?? '').toUpperCase();
  if (isOrderCancelled(key)) return -1;
  const index = ORDER_STATUS_STEPS.indexOf(key as (typeof ORDER_STATUS_STEPS)[number]);
  if (index >= 0) return index;
  if (key === 'PROCESSING') return 1;
  if (key === 'OUT_FOR_DELIVERY') return 3;
  return 1;
}

export function paymentLabel(paymentType?: string | null): string {
  const key = (paymentType ?? '').toUpperCase();
  if (key === 'COD') return 'Cash on Delivery';
  if (key === 'ONLINE') return 'Paid online';
  return key || 'Payment';
}

export function formatMoney(value: string | number | null | undefined): string {
  const amount = typeof value === 'number' ? value : Number(value ?? 0);
  return (Number.isFinite(amount) ? amount : 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

export function formatOrderDate(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatOrderDateTime(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`;
}

export function itemImage(item?: Partial<{ images: string[]; featuredImage: string | null }> | null, variant?: { images?: string[] } | null, fallback?: string | null): string | undefined {
  return item?.featuredImage ?? item?.images?.[0] ?? variant?.images?.[0] ?? fallback ?? undefined;
}

export function summaryItemTitle(entry: OrderSummaryItem): string {
  return entry.item?.title ?? 'Product';
}

export function summaryItemPrice(entry: OrderSummaryItem): number {
  const value = Number(entry.variant?.mrp ?? 0);
  return Number.isFinite(value) ? value : 0;
}

export function detailItemPrice(entry: ServerOrderDetailItem): number {
  const value = Number(entry.sellingPrice ?? entry.mrp ?? 0);
  return Number.isFinite(value) ? value : 0;
}

export function detailItemMrp(entry: ServerOrderDetailItem): number {
  const value = Number(entry.mrp ?? 0);
  return Number.isFinite(value) ? value : 0;
}

export function detailItemTotal(entry: ServerOrderDetailItem): number {
  const value = Number(entry.total);
  if (Number.isFinite(value) && value > 0) return value;
  return detailItemPrice(entry) * (entry.quantity ?? 1);
}

export function detailItemTitle(entry: ServerOrderDetailItem): string {
  return entry.productName ?? entry.item?.title ?? 'Product';
}

export function detailItemImage(entry: ServerOrderDetailItem): string | undefined {
  return itemImage(entry.item, entry.variant as { images?: string[] } | null | undefined, entry.imageUrl);
}

export function detailAddressLine(address?: ServerOrderDetail['deliveryAddress']): string | null {
  if (!address) return null;
  const parts = [
    address.flatnumber !== undefined && address.flatnumber !== null ? `Flat ${address.flatnumber}` : null,
    address.city,
    address.state,
    address.pincode,
  ].filter((part): part is string => !!part);
  return parts.length ? parts.join(', ') : null;
}
