import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { Image } from 'expo-image';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { AlertCircle, ArrowLeft, Check, MapPin, Package, Receipt, Store, XCircle } from 'lucide-react-native';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import { cancelOrder, getOrderById } from '@/services/commerce';
import {
  ORDER_STATUS_STEPS,
  detailAddressLine,
  detailItemImage,
  detailItemMrp,
  detailItemPrice,
  detailItemTitle,
  detailItemTotal,
  formatMoney,
  formatOrderDateTime,
  isOrderCancelled,
  orderStatusMeta,
  orderStepIndex,
  paymentLabel,
} from '@/services/order-view';
import { EmptyState } from '@/components/ui';

/** Statuses the customer is still allowed to cancel. */
const CANCELLABLE = ['PENDING', 'CONFIRMED', 'PROCESSING'];

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token, user } = useStore();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const orderQuery = useQuery({
    queryKey: ['orders', 'detail', id],
    queryFn: () => getOrderById(token!, id),
    enabled: !!token && !!id,
  });
  const order = orderQuery.data;

  const confirmCancel = () => {
    Alert.alert(
      'Cancel this order?',
      'The order will be cancelled with the shop. This cannot be undone.',
      [
        { text: 'Keep order', style: 'cancel' },
        { text: 'Cancel order', style: 'destructive', onPress: () => { void runCancel(); } },
      ],
    );
  };

  const runCancel = async () => {
    if (!token || !id) return;
    setCancelling(true);
    setCancelError('');
    try {
      await cancelOrder(token, id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      await queryClient.invalidateQueries({ queryKey: ['orders'] });
      await orderQuery.refetch();
    } catch (error) {
      setCancelError(error instanceof Error ? error.message : 'Unable to cancel this order.');
    } finally {
      setCancelling(false);
    }
  };

  const header = (
    <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
      <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
        <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
      </TouchableOpacity>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>Order Details</Text>
        <Text style={styles.sub} numberOfLines={1}>{id ? `Order #${id.slice(0, 8).toUpperCase()}` : 'Order'}</Text>
      </View>
    </View>
  );

  if (!token) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        {header}
        <EmptyState
          icon={<Package size={30} color={C.primary} strokeWidth={1.8} />}
          title="Sign in to view this order"
          sub="Order details are linked to your account."
          actionLabel="Sign In"
          onAction={() => router.push('/login' as never)}
        />
      </View>
    );
  }

  if (orderQuery.isLoading) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        {header}
        <View style={styles.state}>
          <ActivityIndicator color={C.primary} />
          <Text style={styles.stateText}>Fetching order details</Text>
        </View>
      </View>
    );
  }

  if (orderQuery.isError || !order) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        {header}
        <EmptyState
          icon={<Package size={30} color={C.primary} strokeWidth={1.8} />}
          title="Order didn’t load"
          sub={orderQuery.error?.message ?? 'This order may no longer be available.'}
          actionLabel="Try Again"
          onAction={() => { void orderQuery.refetch(); }}
        />
      </View>
    );
  }

  const meta = orderStatusMeta(order.status);
  const cancelled = isOrderCancelled(order.status);
  const canCancel = !cancelled && CANCELLABLE.includes(order.status.toUpperCase());
  const stepIndex = orderStepIndex(order.status);
  const addressLine = detailAddressLine(order.deliveryAddress);
  const itemsTotal = order.orderItems.reduce((sum, entry) => sum + detailItemTotal(entry), 0);
  const itemCount = order.orderItems.reduce((sum, entry) => sum + (entry.quantity ?? 1), 0);
  const billRows: { label: string; value: string; green?: boolean }[] = [
    { label: 'Item total', value: `₹${formatMoney(itemsTotal)}` },
  ];
  if (Number(order.discountAmount) > 0) billRows.push({ label: 'Discount', value: `− ₹${formatMoney(order.discountAmount)}`, green: true });
  if (order.couponCode) billRows.push({ label: `Coupon (${order.couponCode})`, value: 'Applied', green: true });
  if (Number(order.rewardDiscount) > 0) billRows.push({ label: 'Reward points', value: `− ₹${formatMoney(order.rewardDiscount)}`, green: true });
  if (Number(order.shippingCharge) > 0) billRows.push({ label: 'Delivery fee', value: `₹${formatMoney(order.shippingCharge)}` });
  else billRows.push({ label: 'Delivery fee', value: 'FREE', green: true });
  if (Number(order.platformFee) > 0) billRows.push({ label: 'Platform fee', value: `₹${formatMoney(order.platformFee)}` });
  if (Number(order.taxAmount) > 0) billRows.push({ label: 'Taxes', value: `₹${formatMoney(order.taxAmount)}` });

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      {header}

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
        {/* Live status card */}
        <View style={[styles.liveCard, cancelled && styles.liveCardCancelled]}>
          <View style={styles.pulseDotWrap}>
            {cancelled
              ? <XCircle size={18} color={C.danger} strokeWidth={2.2} />
              : <View style={[styles.pulseDot, meta.label === 'Delivered' && { backgroundColor: C.primary }]} />}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.liveTitle}>{meta.label}</Text>
            <Text style={styles.liveSub}>
              {cancelled
                ? order.cancelReason || 'This order was cancelled'
                : `${paymentLabel(order.paymentType)} · placed ${formatOrderDateTime(order.createdAt)}`}
            </Text>
          </View>
          <View style={[styles.liveChip, { backgroundColor: meta.soft }]}>
            <Text style={[styles.liveChipText, { color: meta.color }]}>₹{formatMoney(order.grandTotal)}</Text>
          </View>
        </View>

        {/* Timeline */}
        {cancelled ? (
          <View style={styles.card}>
            <View style={styles.itemsHead}>
              <XCircle size={14} color={C.danger} strokeWidth={2.2} />
              <Text style={styles.itemsTitle}>Order {meta.label.toLowerCase()}</Text>
            </View>
            <Text style={styles.cancelNote}>
              {order.cancelledAt ? `Cancelled on ${formatOrderDateTime(order.cancelledAt)}. ` : ''}
              {order.cancelReason ? `Reason: ${order.cancelReason}.` : 'No further updates will arrive for this order.'}
            </Text>
          </View>
        ) : (
          <View style={styles.card}>
            {ORDER_STATUS_STEPS.map((step, i) => {
              const stepMeta = orderStatusMeta(step);
              const done = i < stepIndex;
              const active = i === stepIndex;
              const isLast = i === ORDER_STATUS_STEPS.length - 1;
              return (
                <View key={step} style={styles.stepRow}>
                  <View style={styles.railWrap}>
                    <View style={[styles.railDot, (done || active) && styles.railDotDone, active && styles.railDotActive]}>
                      {done && <Check size={10} color="#fff" strokeWidth={3.4} />}
                    </View>
                    {!isLast && <View style={[styles.railLine, done && styles.railLineDone]} />}
                  </View>
                  <View style={{ flex: 1, paddingBottom: isLast ? 0 : 22 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={[styles.stepTitle, (done || active) && styles.stepTitleDone]}>{stepMeta.label}</Text>
                      {active && <Text style={styles.stepTime}>Now</Text>}
                    </View>
                    <Text style={styles.stepSub}>{stepSubtitle(step, order.createdAt, order.updatedAt)}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Deliver to */}
        <View style={styles.card}>
          <View style={styles.addrRow}>
            <MapPin size={14} color={C.primary} strokeWidth={2.2} />
            <Text style={styles.addrLabel}>DELIVERING TO</Text>
          </View>
          {addressLine ? (
            <>
              <Text style={styles.addrName}>{user?.name ?? 'Delivery address'}</Text>
              <Text style={styles.addrLine}>{addressLine}</Text>
            </>
          ) : (
            <Text style={styles.addrLine}>Address details are not available for this order.</Text>
          )}
          {order.shopkeeper?.shopname ? (
            <View style={styles.shopRow}>
              <Store size={13} color={C.sub} strokeWidth={2.2} />
              <Text style={styles.shopName}>Sold by {order.shopkeeper.shopname}</Text>
            </View>
          ) : null}
        </View>

        {/* Items */}
        <View style={styles.card}>
          <View style={styles.itemsHead}>
            <Package size={14} color={C.sub} strokeWidth={2.2} />
            <Text style={styles.itemsTitle}>{itemCount} item{itemCount === 1 ? '' : 's'}</Text>
          </View>
          {order.orderItems.map((entry, index) => {
            const image = detailItemImage(entry);
            const price = detailItemPrice(entry);
            const mrp = detailItemMrp(entry);
            const quantity = entry.quantity ?? 1;
            return (
              <View key={entry.id ?? `${order.id}-${index}`} style={styles.itemRow}>
                <View style={styles.itemTile}>
                  {image ? (
                    <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel={detailItemTitle(entry)} />
                  ) : (
                    <Package size={18} color={C.faint} strokeWidth={1.8} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName} numberOfLines={2}>{detailItemTitle(entry)}</Text>
                  <Text style={styles.itemQty}>
                    {entry.variantName ? `${entry.variantName} · ` : ''}Qty {quantity} × ₹{formatMoney(price)}
                  </Text>
                  {mrp > price ? <Text style={styles.itemMrp}>MRP ₹{formatMoney(mrp)}</Text> : null}
                </View>
                <Text style={styles.itemTotal}>₹{formatMoney(detailItemTotal(entry))}</Text>
              </View>
            );
          })}
        </View>

        {/* Bill */}
        <View style={styles.card}>
          <View style={styles.itemsHead}>
            <Receipt size={14} color={C.sub} strokeWidth={2.2} />
            <Text style={styles.itemsTitle}>Bill details</Text>
          </View>
          {billRows.map(row => (
            <View key={row.label} style={styles.billRow}>
              <Text style={styles.billLabel}>{row.label}</Text>
              <Text style={[styles.billValue, row.green && { color: C.primary }]}>{row.value}</Text>
            </View>
          ))}
          <View style={styles.billDivider} />
          <View style={styles.billRow}>
            <Text style={styles.billTotal}>Grand total</Text>
            <Text style={styles.billTotalValue}>₹{formatMoney(order.grandTotal)}</Text>
          </View>
          <Text style={styles.billPaid}>{paymentLabel(order.paymentType)}</Text>
        </View>

        {/* Cancel order */}
        {canCancel ? (
          <View style={styles.cancelCard}>
            <View style={styles.cancelHead}>
              <AlertCircle size={15} color={C.danger} strokeWidth={2.2} />
              <Text style={styles.cancelTitle}>Changed your mind?</Text>
            </View>
            <Text style={styles.cancelSub}>You can cancel this order until the shop packs it.</Text>
            {cancelError ? <Text style={styles.cancelError}>{cancelError}</Text> : null}
            <TouchableOpacity
              style={[styles.cancelBtn, cancelling && styles.cancelBtnBusy]}
              onPress={confirmCancel}
              disabled={cancelling}
              activeOpacity={0.85}
            >
              {cancelling ? <ActivityIndicator color={C.danger} size="small" /> : (
                <>
                  <XCircle size={16} color={C.danger} strokeWidth={2.2} />
                  <Text style={styles.cancelBtnText}>Cancel order</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function stepSubtitle(step: string, createdAt: string, updatedAt: string): string {
  switch (step) {
    case 'PENDING': return 'Order received by the store';
    case 'CONFIRMED': return 'Store confirmed your order';
    case 'PACKED': return 'Your items are packed with care';
    case 'SHIPPED': return 'Your order is on the way';
    case 'DELIVERED': return 'Updated ' + formatOrderDateTime(updatedAt || createdAt);
    default: return '';
  }
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 12 },
  back: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '900', color: C.ink, letterSpacing: -0.3 },
  sub: { fontSize: 11.5, color: C.sub, marginTop: 1 },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingBottom: 60 },
  stateText: { fontSize: 12.5, color: C.sub, fontWeight: '600' },
  liveCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.dark,
    borderRadius: 18, padding: 16, marginBottom: 14,
  },
  liveCardCancelled: { backgroundColor: '#3A1A1A' },
  pulseDotWrap: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  pulseDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.gold, shadowColor: C.gold, shadowOpacity: 0.9, shadowRadius: 8, shadowOffset: { width: 0, height: 0 }, elevation: 6 },
  liveTitle: { color: '#fff', fontSize: 16, fontWeight: '900' },
  liveSub: { color: 'rgba(255,255,255,0.6)', fontSize: 11.5, marginTop: 3 },
  liveChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  liveChipText: { fontSize: 12.5, fontWeight: '900' },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.line, marginBottom: 14 },
  stepRow: { flexDirection: 'row' },
  railWrap: { alignItems: 'center', width: 26 },
  railDot: {
    width: 20, height: 20, borderRadius: 10, backgroundColor: C.line, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: C.line,
  },
  railDotDone: { backgroundColor: C.primary, borderColor: C.primary },
  railDotActive: { shadowColor: C.primary, shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 0 }, elevation: 4 },
  railLine: { flex: 1, width: 2, backgroundColor: C.line, marginVertical: 3, borderRadius: 1 },
  railLineDone: { backgroundColor: C.primary },
  stepTitle: { fontSize: 13.5, fontWeight: '800', color: C.faint },
  stepTitleDone: { color: C.ink },
  stepTime: { fontSize: 10.5, color: C.sub, fontWeight: '700' },
  stepSub: { fontSize: 11, color: C.sub, marginTop: 2 },
  cancelNote: { fontSize: 12.5, color: C.sub, lineHeight: 18 },
  addrRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  addrLabel: { fontSize: 9.5, fontWeight: '800', color: C.faint, letterSpacing: 1 },
  addrName: { fontSize: 13.5, fontWeight: '800', color: C.ink },
  addrLine: { fontSize: 12, color: C.sub, marginTop: 3, lineHeight: 17 },
  shopRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.line },
  shopName: { fontSize: 12, color: C.sub, fontWeight: '700' },
  itemsHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  itemsTitle: { fontSize: 13, fontWeight: '800', color: C.ink },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 7 },
  itemTile: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.bg, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line },
  itemName: { fontSize: 12.5, fontWeight: '700', color: C.ink },
  itemQty: { fontSize: 10.5, color: C.sub, marginTop: 2 },
  itemMrp: { fontSize: 10, color: C.faint, marginTop: 1, textDecorationLine: 'line-through' },
  itemTotal: { fontSize: 12.5, fontWeight: '800', color: C.ink },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 5 },
  billLabel: { fontSize: 12.5, color: C.sub, fontWeight: '600' },
  billValue: { fontSize: 12.5, color: C.ink, fontWeight: '700' },
  billDivider: { height: 1, backgroundColor: C.line, marginVertical: 8 },
  billTotal: { fontSize: 13.5, fontWeight: '900', color: C.ink },
  billTotalValue: { fontSize: 15, fontWeight: '900', color: C.ink },
  billPaid: { fontSize: 11, color: C.faint, fontWeight: '700', marginTop: 4 },
  cancelCard: {
    backgroundColor: '#fff', borderRadius: 18, padding: 16, borderWidth: 1,
    borderColor: C.dangerSoft, marginBottom: 14,
  },
  cancelHead: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  cancelTitle: { fontSize: 13.5, fontWeight: '800', color: C.ink },
  cancelSub: { fontSize: 11.5, color: C.sub, marginTop: 4, lineHeight: 16 },
  cancelError: { fontSize: 11.5, color: C.danger, fontWeight: '700', marginTop: 8 },
  cancelBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
    marginTop: 12, borderRadius: 13, paddingVertical: 13,
    backgroundColor: C.dangerSoft, borderWidth: 1.2, borderColor: 'rgba(220,38,38,0.22)',
  },
  cancelBtnBusy: { opacity: 0.7 },
  cancelBtnText: { fontSize: 13.5, fontWeight: '800', color: C.danger },
});
