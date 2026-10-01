import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { router, Stack } from 'expo-router';
import { ArrowLeft, ShoppingBasket, ShieldCheck, Phone } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';

/** Login with phone → OTP (demo: any 4 digits verify). */
export default function Login() {
  const { login } = useStore();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    if (step !== 'otp') return;
    setTimer(30);
    const i = setInterval(() => setTimer(t => (t > 0 ? t - 1 : 0)), 1000);
    return () => clearInterval(i);
  }, [step]);

  const sendOtp = () => {
    if (phone.length !== 10) { setError('Enter a valid 10-digit mobile number'); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setError('');
    setBusy(true);
    setTimeout(() => { setBusy(false); setStep('otp'); }, 700);
  };

  const verify = (code: string) => {
    if (code.length < 4) { setError('Enter the 4-digit code'); return; }
    setError('');
    setBusy(true);
    setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      login('Aarav Sharma', phone);
      router.replace('/(tabs)/home' as never);
    }, 900);
  };

  // Auto-verify once 4 digits are in
  useEffect(() => { if (step === 'otp' && otp.length === 4 && !busy) verify(otp); }, [otp]);

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ headerShown: false }} />
      <TouchableOpacity style={styles.back} onPress={() => (step === 'otp' ? setStep('phone') : router.back())} activeOpacity={0.6}>
        <ArrowLeft size={22} color={C.ink} strokeWidth={2.2} />
      </TouchableOpacity>

      <View style={styles.brand}>
        <View style={styles.logo}><ShoppingBasket size={22} color="#fff" strokeWidth={1.9} /></View>
        <Text style={styles.brandName}>GharKart</Text>
      </View>

      {step === 'phone' ? (
        <View style={styles.body}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.sub}>Log in to shop your daily essentials</Text>

          <View style={styles.phoneRow}>
            <View style={styles.codeBox}><Text style={styles.codeText}>+91</Text></View>
            <TextInput
              style={styles.phoneInput}
              keyboardType="phone-pad"
              maxLength={10}
              placeholder="Mobile number"
              placeholderTextColor={C.faint}
              value={phone}
              onChangeText={t => { setPhone(t.replace(/\D/g, '')); setError(''); }}
            />
            <Phone size={17} color={C.faint} strokeWidth={2} />
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.cta, phone.length !== 10 && { opacity: 0.45 }]}
            onPress={sendOtp}
            disabled={busy}
            activeOpacity={0.85}
          >
            {busy ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.ctaText}>Send OTP</Text>}
          </TouchableOpacity>

          <View style={styles.trust}>
            <ShieldCheck size={13} color={C.primary} strokeWidth={2.2} />
            <Text style={styles.trustText}>Your number is safe with us. Never shared.</Text>
          </View>
        </View>
      ) : (
        <View style={styles.body}>
          <Text style={styles.title}>Verify OTP</Text>
          <Text style={styles.sub}>Code sent to +91 {phone}. Demo: enter any 4 digits</Text>

          <TouchableOpacity style={styles.otpBoxes} onPress={() => {}} activeOpacity={1}>
            {[0, 1, 2, 3].map(i => (
              <View key={i} style={[styles.otpBox, otp.length === i && styles.otpBoxActive]}>
                <Text style={styles.otpDigit}>{otp[i] ?? ''}</Text>
              </View>
            ))}
            <TextInput
              style={styles.otpHidden}
              keyboardType="number-pad"
              maxLength={4}
              value={otp}
              autoFocus
              onChangeText={t => { setOtp(t.replace(/\D/g, '')); setError(''); }}
            />
          </TouchableOpacity>
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.resendRow}>
            {timer > 0 ? (
              <Text style={styles.resendOff}>Resend code in {timer}s</Text>
            ) : (
              <TouchableOpacity onPress={() => setTimer(30)}><Text style={styles.resendOn}>Resend code</Text></TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => setStep('phone')}><Text style={styles.changeNum}>Change number</Text></TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.cta} onPress={() => verify(otp)} disabled={busy} activeOpacity={0.85}>
            {busy ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.ctaText}>Verify & Continue</Text>}
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.foot}>By continuing you agree to our Terms & Privacy Policy</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 26 },
  back: { marginTop: 58, width: 42, height: 42, borderRadius: 14, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 34 },
  logo: { width: 40, height: 40, borderRadius: 13, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: 20, fontWeight: '900', color: C.ink, letterSpacing: -0.5 },
  body: { marginTop: 46 },
  title: { fontSize: 27, fontWeight: '900', color: C.ink, letterSpacing: -0.6 },
  sub: { fontSize: 14, color: C.sub, marginTop: 8, lineHeight: 20 },
  phoneRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 30,
    backgroundColor: C.bg, borderRadius: 16, paddingHorizontal: 14, height: 58, borderWidth: 1.4, borderColor: C.line,
  },
  codeBox: { borderRightWidth: 1, borderRightColor: C.line, paddingRight: 10 },
  codeText: { fontSize: 15.5, fontWeight: '800', color: C.ink },
  phoneInput: { flex: 1, fontSize: 16.5, fontWeight: '700', color: C.ink, letterSpacing: 1 },
  error: { color: C.danger, fontSize: 12.5, marginTop: 10, fontWeight: '600' },
  cta: {
    backgroundColor: C.primary, borderRadius: 16, height: 56, alignItems: 'center', justifyContent: 'center', marginTop: 28,
    shadowColor: C.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.22, shadowRadius: 14, elevation: 6,
  },
  ctaText: { color: '#fff', fontSize: 15.5, fontWeight: '800' },
  trust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 20 },
  trustText: { fontSize: 12, color: C.sub },
  otpBoxes: { flexDirection: 'row', gap: 12, marginTop: 30, position: 'relative' },
  otpBox: {
    width: 62, height: 62, borderRadius: 16, backgroundColor: C.bg, borderWidth: 1.6, borderColor: C.line,
    alignItems: 'center', justifyContent: 'center',
  },
  otpBoxActive: { borderColor: C.primary, backgroundColor: C.primarySoft },
  otpDigit: { fontSize: 24, fontWeight: '900', color: C.ink },
  otpHidden: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0 },
  resendRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22 },
  resendOff: { fontSize: 13, color: C.faint, fontWeight: '600' },
  resendOn: { fontSize: 13, color: C.primary, fontWeight: '800' },
  changeNum: { fontSize: 13, color: C.sub, fontWeight: '700' },
  foot: { position: 'absolute', bottom: 34, alignSelf: 'center', fontSize: 11.5, color: C.faint, textAlign: 'center', paddingHorizontal: 30 },
});
