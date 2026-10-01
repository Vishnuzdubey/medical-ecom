import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Package, ChevronRight, Clock, Navigation } from 'lucide-react-native';
import C from '@/constants/colors';
import { useStore, orderStatus, ORDER_STEPS } from '@/store/StoreContext';
import { byId } from '@/data/catalog';
import { EmptyState } from '@/components/ui';
import IconTile from '@/components/IconTile';

const STATUS_META: Record<string, { label: string; color: string; soft: string }> = {
  placed: { label: 'Placed', color: C.blue, soft: C.blueSoft },
  packed: { label: 'Packing', color: C.gold, soft: C.goldSoft },
  out: { label: 'Out for Delivery', color: C.accent, soft: C.accentSoft },
  delivered: { label: 'Delivered', color: C.primary, soft: C.primarySoft },
};

export default function OrdersScreen() {
  const { orders } = useStore();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>My Orders</Text>
        <Text style={styles.sub}>{orders.length > 0 ? `${orders.length} order${orders.length > 1 ? 's' : ''} · track them live` : 'All your orders in one place'}</Text>
      </View>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package size={30} color={C.primary} strokeWidth={1.8} />}
          title="No orders yet"
          sub="Your grocery hauls will show up here once you place your first order."
          actionLabel="Start Shopping"
          onAction={() => router.replace('/(tabs)/home' as never)}
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
          {orders.map(o => {
            const st = orderStatus(o);
            const meta = STATUS_META[st];
            const items = o.items.slice(0, 4).map(i => byId(i.productId)).filter(Boolean);
            const extra = o.items.reduce((n, i) => n + i.qty, 0) - items.length;
            return (
              <TouchableOpacity key={o.id} style={styles.card} activeOpacity={0.8} onPress={() => router.push(`/order-tracking?id=${o.id}` as never)}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.orderId}>Order #{o.id}</Text>
                    <Text style={styles.orderDate}>{new Date(o.placedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {o.items.length} items</Text>
                  </View>
                  <View style={[styles.statusChip, { backgroundColor: meta.soft }]}>
                    <Text style={[styles.statusText, { color: meta.color }]}>{meta.label}</Text>
                  </View>
                </View>

                <View style={styles.itemsRow}>
                  {items.map(p => p && (
                    <IconTile key={p.id} icon={p.icon} tint={p.tint} soft={p.soft} size={44} radius={12} />
                  ))}
                  {extra > 0 && (
                    <View style={styles.moreTile}><Text style={styles.moreText}>+{extra}</Text></View>
                  )}
                </View>

                <View style={styles.cardBottom}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    {st === 'out' ? <Navigation size={12} color={C.accent} strokeWidth={2.4} /> : <Clock size={12} color={C.sub} strokeWidth={2.2} />}
                    <Text style={styles.eta}>{ORDER_STEPS.find(s => s.key === st)?.label}{st !== 'delivered' ? ' · arriving soon' : ''}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Text style={styles.total}>₹{o.total.toLocaleString('en-IN')}</Text>
                    <ChevronRight size={14} color={C.faint} strokeWidth={2.4} />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 16, paddingBottom: 14 },
  title: { fontSize: 23, fontWeight: '900', color: C.ink, letterSpacing: -0.4 },
  sub: { fontSize: 12.5, color: C.sub, marginTop: 3 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.line },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  orderId: { fontSize: 14.5, fontWeight: '800', color: C.ink },
  orderDate: { fontSize: 11.5, color: C.sub, marginTop: 2 },
  statusChip: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999 },
  statusText: { fontSize: 10.5, fontWeight: '800' },
  itemsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  moreTile: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: C.line,
  },
  moreText: { fontSize: 11, fontWeight: '800', color: C.sub },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
  eta: { fontSize: 11.5, fontWeight: '700', color: C.sub },
  total: { fontSize: 14, fontWeight: '900', color: C.ink },
});
