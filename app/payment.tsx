import { BRAND } from '@/constants/brand';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import type { PaymentMethod } from '@/types';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { AlertCircle, ArrowLeft, Banknote, CheckCircle2, CreditCard, ShieldCheck, Smartphone } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Easing, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const META: Record<PaymentMethod, { icon: typeof Smartphone; label: string; sub: string }> = {
  upi: { icon: Smartphone, label: 'Waiting for UPI approval', sub: 'Approve the collect request in your UPI app' },
  card: { icon: CreditCard, label: 'Processing card payment', sub: 'Secure 3-D verification in progress' },
  cod: { icon: Banknote, label: 'Confirming your order', sub: 'Keep ₹ handy at the door' },
};

/** Simulated payment processing → order success. */
export default function PaymentScreen() {
  const { id, method, serverCheckout, paymentType, orderId, razorpayKeyId, amount, email, name, phone } = useLocalSearchParams<{
    id: string;
    method: string;
    serverCheckout?: string;
    paymentType?: string;
    orderId?: string;
    razorpayKeyId?: string;
    amount?: string;
    email?: string;
    name?: string;
    phone?: string;
  }>();
  const { orders } = useStore();
  const order = orders.find(o => o.id === id);
  const pay: PaymentMethod = method === 'card' ? 'card' : method === 'cod' ? 'cod' : 'upi';
  const spin = useRef(new Animated.Value(0)).current;
  const launchStarted = useRef(false);
  const [serverState, setServerState] = React.useState<'launching' | 'awaiting-verification' | 'failed' | 'unavailable'>('launching');
  const [serverMessage, setServerMessage] = React.useState('');
  const [paymentId, setPaymentId] = React.useState('');

  useEffect(() => {
    if (serverCheckout !== 'true' || paymentType !== 'ONLINE' || launchStarted.current) return;
    launchStarted.current = true;
    if (Platform.OS === 'web' || Constants.executionEnvironment === 'storeClient') {
      setServerState('unavailable');
      setServerMessage('Online payment needs the installed Manav Sewa Ecart development app.');
      return;
    }
    if (!orderId || !razorpayKeyId) {
      setServerState('failed');
      setServerMessage('Checkout did not return a Razorpay order. No payment was attempted.');
      return;
    }
    const openRazorpay = async () => {
      try {
        const { default: RazorpayCheckout } = await import('react-native-razorpay');
        const result = await RazorpayCheckout.open({
          key: razorpayKeyId,
          amount: amount ?? '0',
          currency: 'INR',
          name: BRAND.name,
          order_id: orderId,
          prefill: { name, email, contact: phone },
          theme: { color: C.primary },
        });
        setPaymentId(result.razorpay_payment_id);
        setServerState('awaiting-verification');
        setServerMessage('Payment was submitted to Razorpay. Order confirmation is pending server verification.');
      } catch (error) {
        const details = error as { description?: string; message?: string };
        setServerState('failed');
        setServerMessage(details.description || details.message || 'Payment was cancelled or could not be completed.');
      }
    };
    void openRazorpay();
  }, [amount, email, name, orderId, paymentType, phone, razorpayKeyId, serverCheckout]);

  useEffect(() => {
    if (serverCheckout === 'true') return;
    Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 1100, easing: Easing.linear, useNativeDriver: true }),
    ).start();
    const t = setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      router.replace(`/order-success?id=${id}` as never);
    }, 2100);
    return () => clearTimeout(t);
  }, [id, serverCheckout, spin]);

  const meta = META[pay];

  if (serverCheckout === 'true') {
    const isCod = paymentType === 'COD';
    const awaitingVerification = serverState === 'awaiting-verification';
    return (
      <View style={styles.serverContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.serverCard}>
          <View style={[styles.serverIcon, serverState === 'failed' && styles.serverIconFailed]}>
            {serverState === 'launching' && !isCod ? <ActivityIndicator color={C.primary} /> : serverState === 'failed' ? <AlertCircle size={28} color={C.danger} /> : <CheckCircle2 size={30} color={C.primary} strokeWidth={1.8} />}
          </View>
          <Text style={styles.serverTitle}>{isCod ? 'Checkout accepted' : serverState === 'launching' ? 'Opening secure payment' : awaitingVerification ? 'Payment submitted' : serverState === 'unavailable' ? 'Payment app required' : 'Payment not completed'}</Text>
          <Text style={styles.serverSub}>{isCod ? 'The server accepted the cash-on-delivery checkout request.' : serverMessage || 'Razorpay will open to complete your payment.'}</Text>
          {Number(amount) > 0 ? <Text style={styles.serverReference}>Amount · ₹{(Number(amount) / 100).toLocaleString('en-IN')}</Text> : null}
          {paymentId ? <Text style={styles.serverReference}>Payment reference · {paymentId}</Text> : null}
          {orderId ? <Text style={styles.serverReference}>Razorpay order · {orderId}</Text> : null}
          {isCod || awaitingVerification ? (
            <View style={styles.verificationNote}>
              <ShieldCheck size={15} color={C.accent} />
              <Text style={styles.verificationText}>{isCod ? 'Confirm the final order status with the server before showing tracking.' : 'Signature verification is not available in the supplied API, so payment cannot yet be marked confirmed.'}</Text>
            </View>
          ) : null}
          <TouchableOpacity style={styles.returnButton} onPress={() => router.replace('/cart' as never)} activeOpacity={0.85}>
            <ArrowLeft size={16} color="#fff" strokeWidth={2.2} />
            <Text style={styles.returnText}>Return to cart</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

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
  serverContainer: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 22 },
  serverCard: { width: '100%', maxWidth: 460, backgroundColor: '#fff', borderRadius: 14, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: C.line },
  serverIcon: { width: 62, height: 62, borderRadius: 18, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 17 },
  serverIconFailed: { backgroundColor: C.dangerSoft },
  serverTitle: { color: C.ink, fontSize: 18, fontWeight: '900', textAlign: 'center' },
  serverSub: { color: C.sub, fontSize: 13, lineHeight: 19, marginTop: 8, textAlign: 'center' },
  serverReference: { width: '100%', color: C.faint, fontSize: 10.5, marginTop: 11, textAlign: 'center' },
  verificationNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 11, marginTop: 17, backgroundColor: C.accentSoft, borderRadius: 8 },
  verificationText: { flex: 1, color: C.ink, fontSize: 11, lineHeight: 16 },
  returnButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, minHeight: 46, width: '100%', backgroundColor: C.primary, borderRadius: 8, marginTop: 19 },
  returnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
});
