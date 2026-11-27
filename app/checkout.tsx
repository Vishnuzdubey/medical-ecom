import C from '@/constants/colors';
import { byId } from '@/data/catalog';
import { checkoutServerCart, getServerCart, MINIMUM_CART_SUBTOTAL } from '@/services/commerce';
import { useStore } from '@/store/StoreContext';
import type { PaymentMethod } from '@/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import {
    ArrowLeft,
    Banknote,
    Check,
    CreditCard,
    MapPin, Plus, Smartphone,
    Timer, Zap,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PAY_METHODS: { id: PaymentMethod; icon: typeof Smartphone; label: string; sub: string }[] = [
  { id: 'upi', icon: Smartphone, label: 'UPI', sub: 'GPay, PhonePe, Paytm & more' },
  { id: 'card', icon: CreditCard, label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay' },
  { id: 'cod', icon: Banknote, label: 'Cash on Delivery', sub: 'Pay when it arrives' },
];

export default function CheckoutScreen() {
  const { addresses, selectedAddressId, totals, couponCode, cart, token, user } = useStore();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [method, setMethod] = useState<PaymentMethod>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const serverCartQuery = useQuery({
    queryKey: ['inventory', 'cart', user?.id],
    queryFn: () => getServerCart(token!),
    enabled: !!token,
  });
  const serverCart = serverCartQuery.data;
  const useServerCart = (serverCart?.items.length ?? 0) > 0;
  const cartSubtotal = useServerCart ? serverCart!.subtotal : totals.subtotal;
  const minimumOrderAmountRemaining = Math.max(0, MINIMUM_CART_SUBTOTAL - cartSubtotal);
  const itemTotal = useServerCart ? serverCart!.subtotal : totals.mrpTotal;
  const discount = useServerCart ? serverCart!.discount : totals.mrpTotal - totals.subtotal + totals.couponDiscount;
  const deliveryFee = useServerCart ? serverCart!.shippingCharge : totals.deliveryFee;
  const platformFee = useServerCart ? serverCart!.platformFee : 0;
  const amountToPay = useServerCart ? serverCart!.total : totals.total;

  const address = addresses.find(a => a.id === (selectedAddressId ?? addresses[0]?.id));
  const isExpress = !useServerCart && cart.length > 0 && cart.every(i => byId(i.productId)?.quick ?? false);

  const onPlaceOrder = async () => {
    if (!token) {
      router.push('/login' as never);
      return;
    }
    if (!address) { router.push('/addresses' as never); return; }
    if (serverCartQuery.isError) { setCheckoutError(serverCartQuery.error.message); return; }
    if (serverCartQuery.isLoading) return;
    if (!serverCart?.items.length) { setCheckoutError('Your online cart is empty. Add items before checking out.'); return; }
    if (minimumOrderAmountRemaining > 0) {
      setCheckoutError(`Minimum order value is ₹${MINIMUM_CART_SUBTOTAL.toLocaleString('en-IN')}. Add ₹${minimumOrderAmountRemaining.toLocaleString('en-IN')} more to continue.`);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setSubmitting(true);
    setCheckoutError('');
    try {
      if (method !== 'cod' && Platform.OS !== 'web' && Constants.executionEnvironment === 'storeClient') {
        setCheckoutError('Online payment requires the installed Manav Sewa Ecart development app. Choose Cash on Delivery or open this in the development app.');
        return;
      }
      const checkout = await checkoutServerCart(token, address.id, method === 'cod' ? 'COD' : 'ONLINE');
      if (method === 'cod') {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['orders'] }),
          queryClient.invalidateQueries({ queryKey: ['inventory', 'cart'] }),
        ]);
        const orderId = checkout.order?.id ?? checkout.orderId;
        if (orderId) {
          router.replace({ pathname: '/order-success', params: { id: orderId, serverOrder: 'true' } } as never);
        } else {
          router.replace('/(tabs)/orders' as never);
        }
        return;
      }
      const razorpayOrder = checkout.razorpayOrder;
      const razorpayKeyId = checkout.razorpayKeyId;
      if (checkout.type !== 'ONLINE' || !razorpayOrder || !razorpayKeyId) {
        throw new Error('Checkout did not return valid Razorpay order details.');
      }
      router.push({
        pathname: '/payment',
        params: {
          serverCheckout: 'true',
          addressId: address.id,
          paymentType: checkout.type,
          orderId: razorpayOrder.id,
          razorpayKeyId,
          amount: String(razorpayOrder.amount),
          currency: razorpayOrder.currency,
          email: user?.email ?? '',
          name: user?.name ?? '',
          phone: user?.phone ?? '',
        },
      } as never);
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : 'Unable to start checkout. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <Text style={styles.title}>Checkout</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        {serverCartQuery.isLoading ? <View style={styles.cartLoading}><ActivityIndicator color={C.primary} /><Text style={styles.cartLoadingText}>Checking your cart</Text></View> : null}
        {serverCartQuery.isError ? <Text style={styles.checkoutError}>{serverCartQuery.error.message}</Text> : null}
        {/* Address */}
        <Text style={styles.section}>DELIVERY ADDRESS</Text>
        {address ? (
          <View style={styles.addrCard}>
            <View style={styles.addrBadge}><MapPin size={15} color="#fff" strokeWidth={2.3} /></View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                <Text style={styles.addrName}>{address.name}</Text>
                <View style={styles.addrLabel}><Text style={styles.addrLabelText}>{address.label}</Text></View>
              </View>
              <Text style={styles.addrLine} numberOfLines={2}>{address.line}, {address.area} — {address.pincode}</Text>
            </View>
            <TouchableOpacity style={styles.addrChange} onPress={() => router.push('/addresses' as never)} activeOpacity={0.7}>
              <Text style={styles.addrChangeText}>Change</Text>
            </TouchableOpacity>
          </View>
        ) : null}
        <TouchableOpacity style={styles.addrAdd} onPress={() => router.push('/addresses' as never)} activeOpacity={0.7}>
          <Plus size={14} color={C.primary} strokeWidth={2.6} />
          <Text style={styles.addrAddText}>Add new address</Text>
        </TouchableOpacity>

        {/* Delivery estimate */}
        <View style={styles.etaCard}>
          <View style={styles.etaIcon}>{isExpress ? <Zap size={17} color={C.gold} fill={C.gold} strokeWidth={0} /> : <Timer size={17} color={C.primary} strokeWidth={2.2} />}</View>
          <View style={{ flex: 1 }}>
            <Text style={styles.etaTitle}>{isExpress ? 'Express delivery · ~10 minutes' : 'Standard delivery · 60–90 minutes'}</Text>
            <Text style={styles.etaSub}>{useServerCart ? 'Delivery timing confirmed after order placement' : `Arriving by ${new Date(Date.now() + (isExpress ? 12 : 90) * 60000).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`}</Text>
          </View>
          <Text style={[styles.etaFee, { color: deliveryFee === 0 ? C.primary : C.ink }]}>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</Text>
        </View>

        {/* Payment method */}
        <Text style={[styles.section, { marginTop: 18 }]}>PAYMENT METHOD</Text>
        <View style={styles.payCard}>
          {PAY_METHODS.map((m, i) => (
            <TouchableOpacity key={m.id} style={[styles.payRow, i < PAY_METHODS.length - 1 && styles.payBorder]} onPress={() => { Haptics.selectionAsync().catch(() => {}); setMethod(m.id); }} activeOpacity={0.7}>
              <View style={[styles.payIcon, method === m.id && styles.payIconActive]}><m.icon size={16} color={method === m.id ? C.primary : C.sub} strokeWidth={2.1} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.payLabel}>{m.label}</Text>
                <Text style={styles.paySub}>{m.sub}</Text>
              </View>
              <View style={[styles.radio, method === m.id && styles.radioActive]}>
                {method === m.id && <Check size={11} color="#fff" strokeWidth={3} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Summary */}
        <View style={styles.bill}>
          <View style={styles.billRow}><Text style={styles.billLabel}>{useServerCart ? 'Subtotal' : 'Items total'}</Text><Text style={styles.billValue}>₹{itemTotal.toLocaleString('en-IN')}</Text></View>
          <View style={styles.billRow}><Text style={styles.billLabel}>{useServerCart ? 'Discount' : 'Product discount'}</Text><Text style={[styles.billValue, { color: C.primary }]}>− ₹{discount.toLocaleString('en-IN')}</Text></View>
          {!useServerCart && totals.couponDiscount > 0 && <View style={styles.billRow}><Text style={styles.billLabel}>Coupon ({couponCode})</Text><Text style={[styles.billValue, { color: C.primary }]}>− ₹{totals.couponDiscount.toLocaleString('en-IN')}</Text></View>}
          {platformFee > 0 ? <View style={styles.billRow}><Text style={styles.billLabel}>Platform fee</Text><Text style={styles.billValue}>₹{platformFee.toLocaleString('en-IN')}</Text></View> : null}
          <View style={styles.billRow}><Text style={styles.billLabel}>Delivery fee</Text><Text style={[styles.billValue, { color: deliveryFee === 0 ? C.primary : C.ink }]}>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</Text></View>
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.total}>Total</Text>
            <Text style={styles.totalVal}>₹{amountToPay.toLocaleString('en-IN')}</Text>
          </View>
        </View>
        {checkoutError ? <Text style={styles.checkoutError}>{checkoutError}</Text> : null}
      </ScrollView>

      {/* Sticky pay CTA */}
      <View style={[styles.sticky, { paddingBottom: insets.bottom + 10 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.stickyTotal}>₹{amountToPay.toLocaleString('en-IN')}</Text>
          <Text style={styles.stickySub}>{method === 'cod' ? 'Pay on delivery' : 'Secure payment'}</Text>
        </View>
        <TouchableOpacity style={[styles.payBtn, (submitting || serverCartQuery.isLoading || !!serverCartQuery.error || minimumOrderAmountRemaining > 0) && styles.payBtnDisabled]} activeOpacity={0.85} disabled={submitting || serverCartQuery.isLoading || !!serverCartQuery.error || minimumOrderAmountRemaining > 0} onPress={() => { void onPlaceOrder(); }}>
          {submitting ? <ActivityIndicator color="#fff" size="small" /> :           <Text style={styles.payBtnText}>{minimumOrderAmountRemaining > 0 ? `Add ₹${minimumOrderAmountRemaining.toLocaleString('en-IN')} more` : !token ? 'Sign In to Checkout' : method === 'cod' ? 'Place Order' : 'Pay Now'}</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 12 },
  back: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '900', color: C.ink, letterSpacing: -0.3 },
  section: { fontSize: 10.5, fontWeight: '800', color: C.faint, letterSpacing: 1.2, marginBottom: 9 },
  addrCard: {
    flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: '#fff',
    borderRadius: 16, padding: 14, borderWidth: 1.4, borderColor: C.primary,
  },
  addrBadge: { width: 36, height: 36, borderRadius: 12, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  addrName: { fontSize: 14, fontWeight: '800', color: C.ink },
  addrLabel: { backgroundColor: C.primarySoft, borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  addrLabelText: { fontSize: 9, fontWeight: '800', color: C.primary, letterSpacing: 0.5 },
  addrLine: { fontSize: 12, color: C.sub, marginTop: 3, lineHeight: 17 },
  addrChange: { backgroundColor: C.primarySoft, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 9 },
  addrChangeText: { fontSize: 11.5, fontWeight: '800', color: C.primary },
  addrAdd: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 9, paddingVertical: 11, borderRadius: 13, borderWidth: 1.2, borderStyle: 'dashed', borderColor: '#C9C4B8' },
  addrAddText: { fontSize: 12.5, fontWeight: '800', color: C.primary },
  etaCard: {
    flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: '#fff',
    borderRadius: 16, padding: 14, marginTop: 18, borderWidth: 1, borderColor: C.line,
  },
  etaIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.goldSoft, alignItems: 'center', justifyContent: 'center' },
  etaTitle: { fontSize: 13.5, fontWeight: '800', color: C.ink },
  etaSub: { fontSize: 11.5, color: C.sub, marginTop: 2 },
  etaFee: { fontSize: 13, fontWeight: '900' },
  payCard: { backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  payRow: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 14 },
  payBorder: { borderBottomWidth: 1, borderBottomColor: C.line },
  payIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  payIconActive: { backgroundColor: C.primarySoft },
  payLabel: { fontSize: 13.5, fontWeight: '800', color: C.ink },
  paySub: { fontSize: 11, color: C.sub, marginTop: 2 },
  radio: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#CFC9BC',
    alignItems: 'center', justifyContent: 'center',
  },
  radioActive: { backgroundColor: C.primary, borderColor: C.primary },
  bill: { backgroundColor: '#fff', borderRadius: 16, padding: 15, marginTop: 18, borderWidth: 1, borderColor: C.line },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  billLabel: { fontSize: 13, color: C.sub, fontWeight: '600' },
  billValue: { fontSize: 13, color: C.ink, fontWeight: '800' },
  divider: { height: 1, backgroundColor: C.line, marginVertical: 9 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  total: { fontSize: 15, fontWeight: '900', color: C.ink },
  totalVal: { fontSize: 17, fontWeight: '900', color: C.ink },
  sticky: {
    position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#fff', paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line,
    shadowColor: '#1A1D1A', shadowOffset: { width: 0, height: -6 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 12,
  },
  stickyTotal: { fontSize: 19, fontWeight: '900', color: C.ink },
  stickySub: { fontSize: 10.5, color: C.sub, marginTop: 1, fontWeight: '600' },
  payBtn: {
    flex: 1, backgroundColor: C.primary, borderRadius: 15, paddingVertical: 15, alignItems: 'center',
    shadowColor: C.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.28, shadowRadius: 12, elevation: 6,
  },
  payBtnText: { color: '#fff', fontSize: 14.5, fontWeight: '800' },
  cartLoading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12 },
  cartLoadingText: { fontSize: 12, color: C.sub, fontWeight: '600' },
  checkoutError: { color: C.danger, backgroundColor: C.dangerSoft, padding: 11, borderRadius: 8, fontSize: 12, fontWeight: '600', lineHeight: 17, marginTop: 10 },
  payBtnDisabled: { opacity: 0.65 },
});
