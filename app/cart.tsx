import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { ArrowLeft, ShoppingCart, Ticket, Trash2, Tag } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import { byId } from '@/data/catalog';
import IconTile from '@/components/IconTile';
import { Stepper, EmptyState } from '@/components/ui';

export default function CartScreen() {
  const { cart, setQty, totals, couponCode, applyCoupon } = useStore();
  const insets = useSafeAreaInsets();

  if (cart.length === 0) {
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
          title="Your cart is empty"
          sub="Fill it up with fresh groceries and daily essentials."
          actionLabel="Browse Products"
          onAction={() => router.replace('/(tabs)/home' as never)}
        />
      </View>
    );
  }

  const freeDelGap = 199 - totals.subtotal;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>My Cart</Text>
          <Text style={styles.sub}>{totals.itemCount} item{totals.itemCount !== 1 ? 's' : ''}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        {/* Free delivery progress */}
        {freeDelGap > 0 && (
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
        <View style={styles.itemsCard}>
          {cart.map((item, idx) => {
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
        <TouchableOpacity style={styles.couponCard} onPress={() => router.push('/coupons' as never)} activeOpacity={0.8}>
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
        </TouchableOpacity>

        {/* Bill details */}
        <View style={styles.bill}>
          <Text style={styles.billTitle}>Bill Details</Text>
          <Row label="Items total" value={`₹${totals.mrpTotal.toLocaleString('en-IN')}`} />
          <Row label="Product discount" value={`− ₹${(totals.mrpTotal - totals.subtotal).toLocaleString('en-IN')}`} green />
          {totals.couponDiscount > 0 && <Row label={`Coupon (${couponCode})`} value={`− ₹${totals.couponDiscount.toLocaleString('en-IN')}`} green />}
          <Row label="Delivery fee" value={totals.deliveryFee === 0 ? 'FREE' : `₹${totals.deliveryFee}`} green={totals.deliveryFee === 0} />
          <View style={styles.billDivider} />
          <View style={styles.billTotalRow}>
            <Text style={styles.billTotal}>To Pay</Text>
            <Text style={styles.billTotalVal}>₹{totals.total.toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.savings}>
            <Tag size={12} color={C.primary} strokeWidth={2.4} />
            <Text style={styles.savingsText}>You saved ₹{totals.savings.toLocaleString('en-IN')} on this order</Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky checkout */}
      <View style={[styles.sticky, { paddingBottom: insets.bottom + 10 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.stickyTotal}>₹{totals.total.toLocaleString('en-IN')}</Text>
          <Text style={styles.stickySub}>{totals.itemCount} item{totals.itemCount !== 1 ? 's' : ''} · incl. all taxes</Text>
        </View>
        <TouchableOpacity style={styles.checkoutBtn} activeOpacity={0.85} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); router.push('/checkout' as never); }}>
          <Text style={styles.checkoutText}>Proceed to Checkout</Text>
        </TouchableOpacity>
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
  freeDelText: { fontSize: 12.5, color: C.primary, fontWeight: '600', textAlign: 'center' },
  freeDelBold: { fontWeight: '900' },
  freeDelBar: { height: 5, borderRadius: 3, backgroundColor: 'rgba(11,122,67,0.15)', marginTop: 9, overflow: 'hidden' },
  freeDelFill: { height: 5, borderRadius: 3, backgroundColor: C.primary },
  itemsCard: { backgroundColor: '#fff', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.line },
  itemRow: { flexDirection: 'row', paddingVertical: 10 },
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
  checkoutText: { color: '#fff', fontSize: 14.5, fontWeight: '800' },
});
