import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { Smartphone, CreditCard, Banknote, ShieldCheck } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import type { PaymentMethod } from '@/types';

const META: Record<PaymentMethod, { icon: typeof Smartphone; label: string; sub: string }> = {
  upi: { icon: Smartphone, label: 'Waiting for UPI approval', sub: 'Approve the collect request in your UPI app' },
  card: { icon: CreditCard, label: 'Processing card payment', sub: 'Secure 3-D verification in progress' },
  cod: { icon: Banknote, label: 'Confirming your order', sub: 'Keep ₹ handy at the door' },
};

/** Simulated payment processing → order success. */
export default function PaymentScreen() {
  const { id, method } = useLocalSearchParams<{ id: string; method: string }>();
  const { orders } = useStore();
  const order = orders.find(o => o.id === id);
  const pay: PaymentMethod = method === 'card' ? 'card' : method === 'cod' ? 'cod' : 'upi';
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 1100, easing: Easing.linear, useNativeDriver: true }),
    ).start();
    const t = setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      router.replace(`/order-success?id=${id}` as never);
    }, 2100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const meta = META[pay];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <meta.icon size={30} color={C.primary} strokeWidth={1.8} />
          <Animated.View style={[styles.spinnerRing, { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]} />
        </View>
        <Text style={styles.title}>{meta.label}</Text>
        <Text style={styles.sub}>{meta.sub}</Text>
        <View style={styles.amountWrap}>
          <Text style={styles.amountLbl}>Amount</Text>
          <Text style={styles.amount}>₹{(order?.total ?? 0).toLocaleString('en-IN')}</Text>
        </View>
        <Text style={styles.orderId}>Order #{id}</Text>
      </View>
      <View style={styles.secure}>
        <ShieldCheck size={13} color={C.primary} strokeWidth={2.2} />
        <Text style={styles.secureText}>256-bit encrypted · PCI-DSS compliant (demo checkout)</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: {
    width: '100%', backgroundColor: '#fff', borderRadius: 24, padding: 30, alignItems: 'center',
    borderWidth: 1, borderColor: C.line, shadowColor: '#1A1D1A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.06, shadowRadius: 20, elevation: 6,
  },
  iconWrap: {
    width: 84, height: 84, borderRadius: 28, backgroundColor: C.primarySoft,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  spinnerRing: {
    position: 'absolute', width: 84, height: 84, borderRadius: 28,
    borderWidth: 2.5, borderColor: C.primary, borderTopColor: 'transparent',
  },
  title: { fontSize: 17.5, fontWeight: '900', color: C.ink, textAlign: 'center' },
  sub: { fontSize: 12.5, color: C.sub, textAlign: 'center', marginTop: 7, lineHeight: 18 },
  amountWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 22, backgroundColor: C.bg, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  amountLbl: { fontSize: 12, color: C.sub, fontWeight: '700' },
  amount: { fontSize: 16, fontWeight: '900', color: C.ink },
  orderId: { fontSize: 11.5, color: C.faint, marginTop: 14, fontWeight: '700' },
  secure: { flexDirection: 'row', alignItems: 'center', gap: 6, position: 'absolute', bottom: 42 },
  secureText: { fontSize: 11, color: C.sub, fontWeight: '600' },
});
