import IconTile from '@/components/IconTile';
import { EmptyState, Stepper } from '@/components/ui';
import C from '@/constants/colors';
import { byId } from '@/data/catalog';
import type { ServerCartItem } from '@/services/commerce';
import { clearServerCart, deleteServerCartItem, getServerCart, getServerCartItemCount, MINIMUM_CART_SUBTOTAL, updateServerCartItem } from '@/services/commerce';
import { getInventoryItem } from '@/services/inventory';
import { useStore } from '@/store/StoreContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router, Stack } from 'expo-router';
import { ArrowLeft, ShoppingCart, Tag, Ticket, Trash2 } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CartScreen() {
  const { cart, setQty, totals, couponCode, applyCoupon, token, user } = useStore();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [cartMutationError, setCartMutationError] = React.useState('');
  const [pendingVariantId, setPendingVariantId] = React.useState<string | null>(null);
  const [clearing, setClearing] = React.useState(false);
  const cartQuery = useQuery({
    queryKey: ['inventory', 'cart', user?.id],
    queryFn: () => getServerCart(token!),
    enabled: !!token,
  });
  const serverCart = cartQuery.data;
  const serverItems = serverCart?.items ?? [];
  const showServerCart = serverItems.length > 0;
  const itemCount = showServerCart ? getServerCartItemCount(serverCart) : totals.itemCount;
  const subtotal = showServerCart ? serverCart?.subtotal ?? totals.subtotal : totals.subtotal;
  const total = showServerCart ? serverCart?.total ?? totals.total : totals.total;
  const deliveryFee = showServerCart ? serverCart?.shippingCharge ?? totals.deliveryFee : totals.deliveryFee;
  const discount = showServerCart ? serverCart?.discount ?? 0 : totals.mrpTotal - totals.subtotal + totals.couponDiscount;
  const mrpTotal = showServerCart ? subtotal + discount : totals.mrpTotal;
  const savings = showServerCart ? discount : totals.savings;
  const amountToMinimum = Math.max(0, MINIMUM_CART_SUBTOTAL - subtotal);
  const meetsMinimumOrder = amountToMinimum === 0;

  const changeServerQuantity = async (variantId: string, quantity: number) => {
    if (!token) return;
    setPendingVariantId(variantId);
    setCartMutationError('');
    try {
      if (quantity <= 0) await deleteServerCartItem(token, variantId);
      else await updateServerCartItem(token, variantId, quantity);
      await queryClient.invalidateQueries({ queryKey: ['inventory', 'cart', user?.id] });
    } catch (error) {
      setCartMutationError(error instanceof Error ? error.message : 'Unable to update your cart.');
    } finally {
      setPendingVariantId(null);
    }
  };

  const confirmClearServerCart = () => {
    if (!token) return;
    Alert.alert('Clear cart?', 'All items will be removed from your cart.', [
      { text: 'Keep items', style: 'cancel' },
      {
        text: 'Clear cart',
        style: 'destructive',
        onPress: () => {
          setClearing(true);
          setCartMutationError('');
          clearServerCart(token)
            .then(() => queryClient.invalidateQueries({ queryKey: ['inventory', 'cart', user?.id] }))
            .catch(error => setCartMutationError(error instanceof Error ? error.message : 'Unable to clear your cart.'))
            .finally(() => setClearing(false));
        },
      },
    ]);
  };

  if (cartQuery.isLoading && cart.length === 0 && token) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
          </TouchableOpacity>
          <Text style={styles.title}>My Cart</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.loading}><ActivityIndicator color={C.primary} /><Text style={styles.loadingText}>Loading your cart</Text></View>
      </View>
    );
  }

  if (cart.length === 0 && serverItems.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
          </TouchableOpacity>
          <Text style={styles.title}>My Cart</Text>
          <View style={{ width: 40 }} />
        </View>
        <EmptyState
          icon={<ShoppingCart size={30} color={C.primary} strokeWidth={1.8} />}
          title={cartQuery.isError ? 'Cart didn’t load' : 'Your cart is empty'}
          sub={cartQuery.isError ? cartQuery.error.message : 'Fill it up with fresh groceries and daily essentials.'}
          actionLabel={cartQuery.isError ? 'Try Again' : 'Browse Products'}
          onAction={cartQuery.isError ? () => { void cartQuery.refetch(); } : () => router.replace('/(tabs)/home' as never)}
        />
      </View>
    );
  }

  const freeDelGap = showServerCart ? serverCart?.amountNeededForFreeShipping ?? 0 : Math.max(0, 199 - totals.subtotal);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>My Cart</Text>
          <Text style={styles.sub}>{itemCount} item{itemCount !== 1 ? 's' : ''}</Text>
        </View>
        {showServerCart ? (
          <TouchableOpacity style={styles.clearButton} onPress={confirmClearServerCart} disabled={clearing} activeOpacity={0.7} accessibilityLabel="Clear cart">
            {clearing ? <ActivityIndicator size="small" color={C.danger} /> : <><Trash2 size={15} color={C.danger} /><Text style={styles.clearText}>Clear</Text></>}
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        {!meetsMinimumOrder ? (
          <View style={styles.minimumOrderNotice}>
            <Text style={styles.minimumOrderText}>
              Add ₹{amountToMinimum.toLocaleString('en-IN')} more to meet the ₹{MINIMUM_CART_SUBTOTAL.toLocaleString('en-IN')} minimum order.
            </Text>
          </View>
        ) : null}
        {/* Free delivery progress */}
        {!showServerCart && freeDelGap > 0 && (
          <View style={styles.freeDel}>
            <Text style={styles.freeDelText}>
              Add <Text style={styles.freeDelBold}>₹{freeDelGap}</Text> more for <Text style={styles.freeDelBold}>FREE delivery</Text>
            </Text>
            <View style={styles.freeDelBar}>
              <View style={[styles.freeDelFill, { width: `${Math.min(100, (totals.subtotal / 199) * 100)}%` }]} />
            </View>
          </View>
        )}

        {/* Items */}
        {cartMutationError ? <View style={styles.mutationError}><Text style={styles.mutationErrorText}>{cartMutationError}</Text></View> : null}
        <View style={styles.itemsCard}>
          {showServerCart ? serverItems.map((item, idx) => (
            <ServerCartRow
              key={item.id ?? `${item.itemId ?? 'item'}-${item.variantId ?? idx}`}
              item={item}
              token={token}
              last={idx === serverItems.length - 1}
              busy={pendingVariantId === (item.variantId ?? item.variant?.id)}
              onIncrement={() => { const variantId = item.variantId ?? item.variant?.id; if (variantId) void changeServerQuantity(variantId, (item.quantity ?? 1) + 1); }}
              onDecrement={() => { const variantId = item.variantId ?? item.variant?.id; if (variantId) void changeServerQuantity(variantId, (item.quantity ?? 1) - 1); }}
              onRemove={() => { const variantId = item.variantId ?? item.variant?.id; if (variantId) void changeServerQuantity(variantId, 0); }}
            />
          )) : cart.map((item, idx) => {
            const p = byId(item.productId);
            if (!p) return null;
            return (
              <View key={item.productId} style={[styles.itemRow, idx < cart.length - 1 && styles.itemBorder]}>
                <IconTile icon={p.icon} tint={p.tint} soft={p.soft} size={56} radius={14} />
                <View style={{ flex: 1, marginLeft: 11 }}>
                  <Text style={styles.itemName} numberOfLines={2}>{p.name}</Text>
                  <Text style={styles.itemSize}>{p.size}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <Text style={styles.itemPrice}>₹{p.price.toLocaleString('en-IN')}</Text>
                    {p.mrp > p.price && <Text style={styles.itemMrp}>₹{p.mrp.toLocaleString('en-IN')}</Text>}
                  </View>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 8 }}>
                  <TouchableOpacity onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); setQty(item.productId, 0); }} hitSlop={8}>
                    <Trash2 size={15} color={C.faint} strokeWidth={2} />
                  </TouchableOpacity>
                  <Stepper small qty={item.qty} onInc={() => setQty(item.productId, item.qty + 1)} onDec={() => setQty(item.productId, item.qty - 1)} />
                </View>
              </View>
            );
          })}
        </View>

        {/* Coupon */}
        {!showServerCart ? <TouchableOpacity style={styles.couponCard} onPress={() => router.push('/coupons' as never)} activeOpacity={0.8}>
          <View style={styles.couponIcon}><Ticket size={17} color={C.accent} strokeWidth={2.1} /></View>
          {couponCode ? (
            <View style={{ flex: 1 }}>
              <Text style={styles.couponApplied}>{couponCode} applied · saved ₹{totals.couponDiscount || 25}</Text>
              <TouchableOpacity onPress={() => applyCoupon(null)} hitSlop={6}>
                <Text style={styles.couponRemove}>Remove coupon</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              <Text style={styles.couponTitle}>Apply coupon & save</Text>
              <Text style={styles.couponSub}>FIRST100, SAVE50 & more available</Text>
            </View>
          )}
          <Chevron color={C.faint} />
        </TouchableOpacity> : null}

        {/* Bill details */}
        <View style={styles.bill}>
          <Text style={styles.billTitle}>Bill Details</Text>
          <Row label={showServerCart ? 'Subtotal' : 'Items total'} value={`₹${(showServerCart ? subtotal : mrpTotal).toLocaleString('en-IN')}`} />
          <Row label={showServerCart ? 'Discount' : 'Product discount'} value={`− ₹${(showServerCart ? discount : mrpTotal - subtotal).toLocaleString('en-IN')}`} green />
          {!showServerCart && totals.couponDiscount > 0 && <Row label={`Coupon (${couponCode})`} value={`− ₹${totals.couponDiscount.toLocaleString('en-IN')}`} green />}
          {showServerCart && serverCart?.platformFee ? <Row label="Platform fee" value={`₹${serverCart.platformFee.toLocaleString('en-IN')}`} /> : null}
          <Row label="Delivery fee" value={deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`} green={deliveryFee === 0} />
          <View style={styles.billDivider} />
          <View style={styles.billTotalRow}>
            <Text style={styles.billTotal}>To Pay</Text>
            <Text style={styles.billTotalVal}>₹{total.toLocaleString('en-IN')}</Text>
          </View>
          {savings > 0 ? <View style={styles.savings}>
            <Tag size={12} color={C.primary} strokeWidth={2.4} />
            <Text style={styles.savingsText}>You saved ₹{savings.toLocaleString('en-IN')} on this order</Text>
          </View> : null}
        </View>
      </ScrollView>

      {/* Sticky checkout */}
      <View style={[styles.sticky, { paddingBottom: insets.bottom + 10 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.stickyTotal}>₹{total.toLocaleString('en-IN')}</Text>
          <Text style={styles.stickySub}>{itemCount} item{itemCount !== 1 ? 's' : ''} · incl. all taxes</Text>
        </View>
        <TouchableOpacity
          style={[styles.checkoutBtn, !meetsMinimumOrder && styles.checkoutBtnDisabled]}
          activeOpacity={0.85}
          disabled={!meetsMinimumOrder}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); router.push('/checkout' as never); }}
        >
          <Text style={styles.checkoutText}>{meetsMinimumOrder ? 'Proceed to Checkout' : `Add ₹${amountToMinimum.toLocaleString('en-IN')} more`}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function ServerCartRow({ item, token, last, busy, onIncrement, onDecrement, onRemove }: {
  item: ServerCartItem;
  token: string | null;
  last: boolean;
  busy: boolean;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
}) {
  const productName = item.productName || item.itemName || item.item?.title || item.item?.name || item.product?.title || item.product?.name || item.title || item.name;
  const productId = item.itemId ?? item.productId ?? item.item?.id ?? item.product?.id;
  const productQuery = useQuery({
    queryKey: ['inventory', 'item', productId],
    queryFn: () => getInventoryItem(productId!, token!),
    enabled: !productName && !!productId && !!token,
    staleTime: 5 * 60 * 1000,
  });
  const product = item.item ?? item.product ?? productQuery.data;
  const variant = item.variant ?? product?.defaultVariant;
  const image = item.imageUrl || product?.featuredImage || product?.images?.[0] || variant?.images?.[0];
  const quantity = item.quantity ?? 1;
  const price = Number(variant?.sellingPrice ?? 0) || 0;
  const mrp = Number(variant?.mrp ?? 0) || 0;
  const title = productName || productQuery.data?.title || (productQuery.isLoading ? 'Loading product…' : 'Product name unavailable');
  return (
    <View style={[styles.itemRow, !last && styles.itemBorder]}>
      <View style={styles.serverThumb}>
        {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="contain" accessibilityLabel={product?.title ?? 'Cart product'} /> : <ShoppingCart size={20} color={C.primary} />}
      </View>
      <View style={{ flex: 1, marginLeft: 11 }}>
        <Text style={styles.itemName} numberOfLines={2}>{title}</Text>
        <Text style={styles.itemSize}>{variant?.name ?? 'Selected variant'} · Qty {quantity}</Text>
        {price > 0 ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
          <Text style={styles.itemPrice}>₹{price.toLocaleString('en-IN')}</Text>
          {mrp > price ? <Text style={styles.itemMrp}>₹{mrp.toLocaleString('en-IN')}</Text> : null}
        </View> : null}
      </View>
      <View style={styles.serverControls}>
        <TouchableOpacity onPress={onRemove} disabled={busy || !(item.variantId ?? item.variant?.id)} hitSlop={7} accessibilityLabel="Remove item from cart">
          <Trash2 size={15} color={busy ? C.faint : C.danger} strokeWidth={2} />
        </TouchableOpacity>
        {busy ? <ActivityIndicator size="small" color={C.primary} /> : (
          <Stepper small qty={quantity} onInc={onIncrement} onDec={onDecrement} />
        )}
      </View>
    </View>
  );
}

function Chevron({ color }: { color: string }) {
  return <Text style={{ color, fontSize: 18, fontWeight: '900' }}>›</Text>;
}

function Row({ label, value, green }: { label: string; value: string; green?: boolean }) {
  return (
    <View style={styles.billRow}>
      <Text style={styles.billLabel}>{label}</Text>
      <Text style={[styles.billValue, green && { color: C.primary }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 12 },
  back: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '900', color: C.ink, letterSpacing: -0.3 },
  sub: { fontSize: 11.5, color: C.sub, marginTop: 1 },
  freeDel: { backgroundColor: C.primarySoft, borderRadius: 14, padding: 13, marginBottom: 14 },
  minimumOrderNotice: { backgroundColor: C.accentSoft, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12 },
  minimumOrderText: { color: C.accent, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  freeDelText: { fontSize: 12.5, color: C.primary, fontWeight: '600', textAlign: 'center' },
  freeDelBold: { fontWeight: '900' },
  freeDelBar: { height: 5, borderRadius: 3, backgroundColor: 'rgba(11,122,67,0.15)', marginTop: 9, overflow: 'hidden' },
  freeDelFill: { height: 5, borderRadius: 3, backgroundColor: C.primary },
  itemsCard: { backgroundColor: '#fff', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.line },
  itemRow: { flexDirection: 'row', paddingVertical: 10 },
  serverControls: { alignItems: 'flex-end', justifyContent: 'space-between', paddingVertical: 3 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingText: { fontSize: 13, color: C.sub, fontWeight: '600' },
  serverThumb: { width: 56, height: 56, borderRadius: 8, backgroundColor: C.primarySoft, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  itemBorder: { borderBottomWidth: 1, borderBottomColor: C.line },
  itemName: { fontSize: 13.5, fontWeight: '800', color: C.ink, lineHeight: 18 },
  itemSize: { fontSize: 11.5, color: C.sub, marginTop: 2 },
  itemPrice: { fontSize: 14, fontWeight: '900', color: C.ink },
  itemMrp: { fontSize: 11, color: C.faint, textDecorationLine: 'line-through', fontWeight: '600' },
  couponCard: {
    flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: '#fff',
    borderRadius: 16, padding: 14, marginTop: 14, borderWidth: 1.2, borderStyle: 'dashed', borderColor: 'rgba(244,98,14,0.35)',
  },
  couponIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.accentSoft, alignItems: 'center', justifyContent: 'center' },
  couponTitle: { fontSize: 13.5, fontWeight: '800', color: C.ink },
  couponSub: { fontSize: 11.5, color: C.sub, marginTop: 2 },
  couponApplied: { fontSize: 13.5, fontWeight: '800', color: C.primary },
  couponRemove: { fontSize: 11.5, color: C.sub, marginTop: 2, textDecorationLine: 'underline', fontWeight: '700' },
  bill: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginTop: 14, borderWidth: 1, borderColor: C.line },
  billTitle: { fontSize: 14, fontWeight: '800', color: C.ink, marginBottom: 10 },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  billLabel: { fontSize: 13, color: C.sub, fontWeight: '600' },
  billValue: { fontSize: 13, color: C.ink, fontWeight: '800' },
  billDivider: { height: 1, backgroundColor: C.line, marginVertical: 9 },
  billTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  billTotal: { fontSize: 15, fontWeight: '900', color: C.ink },
  billTotalVal: { fontSize: 17, fontWeight: '900', color: C.ink },
  savings: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 12, backgroundColor: C.primarySoft, borderRadius: 10, paddingVertical: 9 },
  savingsText: { fontSize: 12, fontWeight: '800', color: C.primary },
  sticky: {
    position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#fff', paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line,
    shadowColor: '#1A1D1A', shadowOffset: { width: 0, height: -6 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 12,
  },
  stickyTotal: { fontSize: 19, fontWeight: '900', color: C.ink },
  stickySub: { fontSize: 10.5, color: C.sub, marginTop: 1, fontWeight: '600' },
  checkoutBtn: {
    flex: 1, backgroundColor: C.primary, borderRadius: 15, paddingVertical: 15, alignItems: 'center',
    shadowColor: C.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.28, shadowRadius: 12, elevation: 6,
  },
  checkoutBtnDisabled: { backgroundColor: C.faint, shadowOpacity: 0, elevation: 0 },
  clearButton: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 8, paddingHorizontal: 10, backgroundColor: C.dangerSoft, borderRadius: 8 },
  clearText: { color: C.danger, fontSize: 11, fontWeight: '800' },
  mutationError: { backgroundColor: C.dangerSoft, borderRadius: 8, padding: 10, marginBottom: 10 },
  mutationErrorText: { color: C.danger, fontSize: 11.5, fontWeight: '600' },
  checkoutText: { color: '#fff', fontSize: 14.5, fontWeight: '800' },
});
