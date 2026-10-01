import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { ArrowLeft, Check, Bike, Phone, MapPin, Package, Receipt } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import C from '@/constants/colors';
import { useStore, orderStatus, ORDER_STEPS } from '@/store/StoreContext';
import { byId } from '@/data/catalog';
import { EmptyState } from '@/components/ui';

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, addresses } = useStore();
  const insets = useSafeAreaInsets();
  const [, force] = useState(0);

  // Re-render as the demo order progresses through statuses
  useEffect(() => {
    const i = setInterval(() => force(n => n + 1), 5000);
    return () => clearInterval(i);
  }, []);

  const order = orders.find(o => o.id === id);
  if (!order) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: 100 }}>
        <Stack.Screen options={{ headerShown: false }} />
        <EmptyState title="Order not found" actionLabel="Go Back" onAction={() => router.back()} />
      </View>
    );
  }

  const status = orderStatus(order);
  const stepIndex = ORDER_STEPS.findIndex(s => s.key === status);
  const address = addresses.find(a => a.id === order.addressId);
  const eta = new Date(order.placedAt + 90 * 60000).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Track Order</Text>
          <Text style={styles.sub}>Order #{order.id}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
        {/* Live status card */}
        <View style={styles.liveCard}>
          <View style={styles.pulseDotWrap}>
            <View style={[styles.pulseDot, status === 'delivered' && { backgroundColor: C.primary }]} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.liveTitle}>{ORDER_STEPS[stepIndex].label}</Text>
            <Text style={styles.liveSub}>
              {status === 'delivered' ? 'Delivered · hope you enjoyed!' : `Arriving by ${eta}`}
            </Text>
          </View>
        </View>

        {/* Timeline */}
        <View style={styles.card}>
          {ORDER_STEPS.map((step, i) => {
            const done = i < stepIndex;
            const active = i === stepIndex;
            const isLast = i === ORDER_STEPS.length - 1;
            const time = new Date(order.placedAt + i * 60_000).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
            return (
              <View key={step.key} style={styles.stepRow}>
                <View style={styles.railWrap}>
                  <View style={[styles.railDot, (done || active) && styles.railDotDone, active && styles.railDotActive]}>
                    {done && <Check size={10} color="#fff" strokeWidth={3.4} />}
                  </View>
                  {!isLast && <View style={[styles.railLine, done && styles.railLineDone]} />}
                </View>
                <View style={{ flex: 1, paddingBottom: isLast ? 0 : 22 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={[styles.stepTitle, (done || active) && styles.stepTitleDone]}>{step.label}</Text>
                    {(done || active) && <Text style={styles.stepTime}>{time}</Text>}
                  </View>
                  <Text style={styles.stepSub}>{step.sub}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Delivery partner */}
        {status === 'out' && (
          <View style={styles.partner}>
            <View style={styles.partnerAvatar}><Bike size={18} color="#fff" strokeWidth={2} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.partnerName}>Ramesh K</Text>
              <Text style={styles.partnerSub}>Your delivery partner</Text>
            </View>
            <TouchableOpacity style={styles.callBtn} activeOpacity={0.8} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})}>
              <Phone size={15} color={C.primary} strokeWidth={2.2} />
              <Text style={styles.callText}>Call</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Deliver to */}
        {address && (
          <View style={styles.card}>
            <View style={styles.addrRow}>
              <MapPin size={14} color={C.primary} strokeWidth={2.2} />
              <Text style={styles.addrLabel}>DELIVERING TO</Text>
            </View>
            <Text style={styles.addrName}>{address.name} · {address.label}</Text>
            <Text style={styles.addrLine}>{address.line}, {address.area} — {address.pincode}</Text>
          </View>
        )}

        {/* Items */}
        <View style={styles.card}>
          <View style={styles.itemsHead}>
            <Package size={14} color={C.sub} strokeWidth={2.2} />
            <Text style={styles.itemsTitle}>{order.items.reduce((n, i) => n + i.qty, 0)} items</Text>
          </View>
          {order.items.map(it => {
            const p = byId(it.productId);
            if (!p) return null;
            return (
              <View key={it.productId} style={styles.itemRow}>
                <View style={[styles.itemTile, { backgroundColor: p.soft }]}><p.icon size={18} color={p.tint} strokeWidth={1.8} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName} numberOfLines={1}>{p.name}</Text>
                  <Text style={styles.itemQty}>Qty {it.qty} × ₹{p.price.toLocaleString('en-IN')}</Text>
                </View>
                <Text style={styles.itemTotal}>₹{(it.qty * p.price).toLocaleString('en-IN')}</Text>
              </View>
            );
          })}
          <View style={styles.billRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Receipt size={13} color={C.sub} strokeWidth={2.2} />
              <Text style={styles.billLabel}>Paid via {order.payment === 'cod' ? 'Cash on Delivery' : order.payment.toUpperCase()}</Text>
            </View>
            <Text style={styles.billTotal}>₹{order.total.toLocaleString('en-IN')}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 12 },
  back: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '900', color: C.ink, letterSpacing: -0.3 },
  sub: { fontSize: 11.5, color: C.sub, marginTop: 1 },
  liveCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.dark,
    borderRadius: 18, padding: 16, marginBottom: 14,
  },
  pulseDotWrap: { width: 14, height: 14, alignItems: 'center', justifyContent: 'center' },
  pulseDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.gold, shadowColor: C.gold, shadowOpacity: 0.9, shadowRadius: 8, shadowOffset: { width: 0, height: 0 }, elevation: 6 },
  liveTitle: { color: '#fff', fontSize: 16, fontWeight: '900' },
  liveSub: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 2 },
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
  partner: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff',
    borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.line, marginBottom: 14,
  },
  partnerAvatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  partnerName: { fontSize: 14, fontWeight: '800', color: C.ink },
  partnerSub: { fontSize: 11, color: C.sub, marginTop: 1 },
  callBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.primarySoft, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 11 },
  callText: { color: C.primary, fontWeight: '800', fontSize: 12.5 },
  addrRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  addrLabel: { fontSize: 9.5, fontWeight: '800', color: C.faint, letterSpacing: 1 },
  addrName: { fontSize: 13.5, fontWeight: '800', color: C.ink },
  addrLine: { fontSize: 12, color: C.sub, marginTop: 3, lineHeight: 17 },
  itemsHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  itemsTitle: { fontSize: 13, fontWeight: '800', color: C.ink },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 7 },
  itemTile: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  itemName: { fontSize: 12.5, fontWeight: '700', color: C.ink },
  itemQty: { fontSize: 10.5, color: C.sub, marginTop: 1 },
  itemTotal: { fontSize: 12.5, fontWeight: '800', color: C.ink },
  billRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line,
  },
  billLabel: { fontSize: 12, color: C.sub, fontWeight: '700' },
  billTotal: { fontSize: 15, fontWeight: '900', color: C.ink },
});
