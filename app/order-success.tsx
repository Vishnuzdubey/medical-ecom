import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { Check, MapPin, Timer, Package } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';

export default function OrderSuccessScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, addresses } = useStore();
  const insets = useSafeAreaInsets();
  const order = orders.find(o => o.id === id);
  const address = addresses.find(a => a.id === order?.addressId);

  const scale = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 350, easing: Easing.out(Easing.ease), useNativeDriver: true }),
    ]).start();
  }, []);

  const eta = new Date((order?.placedAt ?? Date.now()) + 90 * 60000)
    .toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <Animated.View style={[styles.checkWrap, { transform: [{ scale }] }]}>
        <View style={styles.checkHalo} />
        <View style={styles.check}>
          <Check size={44} color="#fff" strokeWidth={3.4} />
        </View>
      </Animated.View>

      <Animated.View style={[styles.body, { opacity: fade }]}>
        <Text style={styles.title}>Order Placed!</Text>
        <Text style={styles.sub}>Your groceries are being packed with care</Text>

        <View style={styles.card}>
          <Row icon={<Package size={14} color={C.primary} strokeWidth={2.2} />} label="Order ID" value={`#${id}`} />
          <Row icon={<Timer size={14} color={C.primary} strokeWidth={2.2} />} label="Arriving by" value={eta} />
          {address && (
            <Row icon={<MapPin size={14} color={C.primary} strokeWidth={2.2} />} label="Deliver to" value={`${address.line}, ${address.area}`} last />
          )}
        </View>
      </Animated.View>

      <View style={[styles.ctas, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          style={styles.trackBtn}
          activeOpacity={0.85}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); router.replace(`/order-tracking?id=${id}` as never); }}
        >
          <Text style={styles.trackText}>Track Order</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.shopBtn} activeOpacity={0.8} onPress={() => router.replace('/(tabs)/home' as never)}>
          <Text style={styles.shopText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Row({ icon, label, value, last }: { icon: React.ReactNode; label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <View style={styles.rowIcon}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue} numberOfLines={2}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, alignItems: 'center' },
  checkWrap: { marginTop: 130, alignItems: 'center', justifyContent: 'center' },
  checkHalo: {
    position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: C.primarySoft,
  },
  check: {
    width: 92, height: 92, borderRadius: 30, backgroundColor: C.primary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: C.primary, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.35, shadowRadius: 22, elevation: 12,
  },
  body: { alignItems: 'center', paddingHorizontal: 24, width: '100%' },
  title: { fontSize: 26, fontWeight: '900', color: C.ink, marginTop: 26, letterSpacing: -0.6 },
  sub: { fontSize: 13.5, color: C.sub, marginTop: 7 },
  card: {
    width: '100%', backgroundColor: '#fff', borderRadius: 18, padding: 6,
    borderWidth: 1, borderColor: C.line, marginTop: 26,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.line },
  rowIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { fontSize: 10.5, color: C.faint, fontWeight: '800', letterSpacing: 0.8 },
  rowValue: { fontSize: 13, color: C.ink, fontWeight: '800', marginTop: 2 },
  ctas: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, gap: 10 },
  trackBtn: { backgroundColor: C.primary, borderRadius: 16, paddingVertical: 16, alignItems: 'center', shadowColor: C.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 14, elevation: 8 },
  trackText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  shopBtn: { backgroundColor: '#fff', borderRadius: 16, paddingVertical: 15, alignItems: 'center', borderWidth: 1.4, borderColor: C.line },
  shopText: { color: C.ink, fontSize: 14.5, fontWeight: '800' },
});
