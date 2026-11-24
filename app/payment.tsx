import { BRAND } from '@/constants/brand';
import C from '@/constants/colors';
import { verifyServerCheckout } from '@/services/commerce';
import type { CheckoutPaymentDetails } from '@/services/commerce';
import { loadRazorpayCheckout } from '@/services/razorpay-web';
import { useStore } from '@/store/StoreContext';
import { useQueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type PaymentState = 'loading' | 'ready' | 'launching' | 'awaiting-payment' | 'verifying' | 'failed' | 'unavailable';

function paymentErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === 'object' && 'description' in error && typeof error.description === 'string') {
    return error.description;
  }
  return 'Payment was cancelled or could not be completed.';
}

export default function PaymentScreen() {
  const {
    serverCheckout,
    paymentType,
    addressId,
    orderId,
    razorpayKeyId,
    amount,
    currency,
    email,
    name,
    phone,
  } = useLocalSearchParams<{
    serverCheckout?: string;
    paymentType?: string;
    addressId?: string;
    orderId?: string;
    razorpayKeyId?: string;
    amount?: string;
    currency?: string;
    email?: string;
    name?: string;
    phone?: string;
  }>();
  const { token } = useStore();
  const queryClient = useQueryClient();
  const launchStarted = useRef(false);
  const verificationInFlight = useRef(false);
  const submittedPayment = useRef<CheckoutPaymentDetails | null>(null);
  const [paymentState, setPaymentState] = useState<PaymentState>('loading');
  const [message, setMessage] = useState('Preparing secure payment.');
  const [paymentDetails, setPaymentDetails] = useState<CheckoutPaymentDetails | null>(null);

  useEffect(() => {
    let active = true;
    if (serverCheckout !== 'true' || paymentType !== 'ONLINE') {
      setPaymentState('unavailable');
      setMessage('This payment session is invalid. No order has been confirmed.');
    } else if (!token || !addressId || !orderId || !razorpayKeyId || !amount || !currency || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setPaymentState('unavailable');
      setMessage('Checkout is missing required payment details. No payment was attempted.');
    } else if (Platform.OS !== 'web' && Constants.executionEnvironment === 'storeClient') {
      setPaymentState('unavailable');
      setMessage('Online payment requires the installed Manav Sewa Ecart development app.');
    } else if (Platform.OS === 'web') {
      loadRazorpayCheckout()
        .then(() => { if (active) setPaymentState('ready'); })
        .catch(error => {
          if (!active) return;
          setPaymentState('unavailable');
          setMessage(paymentErrorMessage(error));
        });
    } else {
      setPaymentState('ready');
    }
    return () => { active = false; };
  }, [addressId, amount, currency, orderId, paymentType, razorpayKeyId, serverCheckout, token]);

  const verifyPayment = async (payment: CheckoutPaymentDetails) => {
    if (verificationInFlight.current) return;
    if (!token || !addressId) {
      setPaymentState('failed');
      setMessage('Your session expired. The payment is not confirmed; sign in and contact support before retrying.');
      return;
    }
    verificationInFlight.current = true;
    setPaymentState('verifying');
    setMessage('Verifying your payment securely with the server.');
    try {
      const verification = await verifyServerCheckout(token, addressId, payment);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['orders'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory', 'cart'] }),
      ]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      const confirmedOrderId = verification.order?.id ?? verification.orderId;
      if (confirmedOrderId) {
        router.replace({
          pathname: '/order-success',
          params: { id: confirmedOrderId, serverOrder: 'true' },
        } as never);
      } else {
        router.replace('/(tabs)/orders' as never);
      }
    } catch (error) {
      setPaymentState('failed');
      setMessage(paymentErrorMessage(error));
    } finally {
      verificationInFlight.current = false;
    }
  };

  const handlePaymentSuccess = (payment: CheckoutPaymentDetails) => {
    if (submittedPayment.current) return;
    submittedPayment.current = payment;
    setPaymentDetails(payment);
    void verifyPayment(payment);
  };

  const openRazorpay = async () => {
    if (paymentState !== 'ready' || launchStarted.current || !orderId || !razorpayKeyId || !amount || !currency) return;
    launchStarted.current = true;
    setPaymentState('launching');
    setMessage('Opening Razorpay Checkout.');
    try {
      if (Platform.OS === 'web') {
        const Razorpay = await loadRazorpayCheckout();
        const checkout = new Razorpay({
          key: razorpayKeyId,
          amount: Number(amount),
          currency,
          order_id: orderId,
          name: BRAND.name,
          prefill: { name, email, contact: phone },
          theme: { color: C.primary },
          handler: handlePaymentSuccess,
          modal: {
            ondismiss: () => {
              if (!submittedPayment.current) {
                setPaymentState('failed');
                setMessage('Payment was cancelled. Your order is not confirmed.');
              }
            },
          },
        });
        checkout.on('payment.failed', response => {
          if (!submittedPayment.current) {
            setPaymentState('failed');
            setMessage(response.error?.description || 'Razorpay could not complete the payment.');
          }
        });
        checkout.open();
        setPaymentState('awaiting-payment');
        setMessage('Complete the payment in the Razorpay window.');
      } else {
        const { default: RazorpayCheckout } = await import('react-native-razorpay');
        const payment = await RazorpayCheckout.open({
          key: razorpayKeyId,
          amount,
          currency,
          name: BRAND.name,
          order_id: orderId,
          prefill: { name, email, contact: phone },
          theme: { color: C.primary },
        });
        handlePaymentSuccess(payment);
      }
    } catch (error) {
      if (submittedPayment.current) return;
      setPaymentState('failed');
      setMessage(paymentErrorMessage(error));
    }
  };

  const busy = paymentState === 'loading'
    || paymentState === 'launching'
    || paymentState === 'awaiting-payment'
    || paymentState === 'verifying';
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.card, paymentState === 'failed' && styles.cardFailed]}>
        <View style={[styles.icon, paymentState === 'failed' && styles.iconFailed]}>
          {busy ? <ActivityIndicator color={C.primary} size="large" /> : paymentState === 'failed' || paymentState === 'unavailable' ? <AlertCircle size={30} color={C.danger} /> : <ShieldCheck size={30} color={C.primary} />}
        </View>
        <Text style={styles.title}>
          {paymentState === 'loading' ? 'Preparing secure payment'
            : paymentState === 'ready' ? 'Ready to pay'
              : paymentState === 'launching' ? 'Opening Razorpay'
                : paymentState === 'awaiting-payment' ? 'Complete your payment'
                  : paymentState === 'verifying' ? 'Verifying payment'
                    : paymentState === 'failed' ? 'Payment not confirmed' : 'Payment unavailable'}
        </Text>
        <Text style={styles.sub}>{message}</Text>
        <View style={styles.reference}>
          <Text style={styles.referenceLabel}>Amount</Text>
          <Text style={styles.referenceValue}>₹{(Number(amount || 0) / 100).toLocaleString('en-IN')}</Text>
        </View>
        {orderId ? <Text style={styles.orderId}>Razorpay order · {orderId}</Text> : null}
        <View style={styles.note}>
          <ShieldCheck size={15} color={C.primary} />
          <Text style={styles.noteText}>Your order is confirmed only after the server verifies the payment.</Text>
        </View>
        {paymentState === 'ready' ? (
          <TouchableOpacity style={styles.returnButton} onPress={() => { void openRazorpay(); }} activeOpacity={0.85}>
            <Text style={styles.returnText}>Continue to secure payment</Text>
          </TouchableOpacity>
        ) : null}
        {!busy && paymentState !== 'ready' ? (
          paymentDetails ? (
            <TouchableOpacity style={styles.returnButton} onPress={() => { void verifyPayment(paymentDetails); }} activeOpacity={0.85}>
              <Text style={styles.returnText}>Retry payment verification</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.returnButton} onPress={() => router.replace('/checkout' as never)} activeOpacity={0.85}>
              <ArrowLeft size={16} color="#fff" strokeWidth={2.2} />
              <Text style={styles.returnText}>Return to checkout</Text>
            </TouchableOpacity>
          )
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 22 },
  card: { width: '100%', maxWidth: 460, backgroundColor: '#fff', borderRadius: 18, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: C.line },
  cardFailed: { borderColor: C.dangerSoft },
  icon: { width: 66, height: 66, borderRadius: 22, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  iconFailed: { backgroundColor: C.dangerSoft },
  title: { color: C.ink, fontSize: 19, fontWeight: '900', textAlign: 'center' },
  sub: { color: C.sub, fontSize: 13, lineHeight: 19, marginTop: 8, textAlign: 'center' },
  reference: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line },
  referenceLabel: { color: C.sub, fontSize: 12, fontWeight: '700' },
  referenceValue: { color: C.ink, fontSize: 14, fontWeight: '900' },
  orderId: { color: C.faint, fontSize: 10.5, marginTop: 12, textAlign: 'center' },
  note: { width: '100%', flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 18, padding: 12, backgroundColor: C.primarySoft, borderRadius: 10 },
  noteText: { flex: 1, color: C.ink, fontSize: 11.5, lineHeight: 16 },
  returnButton: { width: '100%', minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.primary, borderRadius: 12, marginTop: 20 },
  returnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
});
