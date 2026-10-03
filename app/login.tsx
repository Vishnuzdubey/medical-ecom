import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { ArrowLeft, ShieldCheck, ShoppingBasket } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function Login() {
  const { signIn, signUp } = useStore();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'MALE' | 'FEMALE' | null>(null);
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) { setError('Enter a valid email address'); return; }
    if (!password) { setError('Enter your password'); return; }
    if (mode === 'signup') {
      if (!name.trim()) { setError('Enter your name'); return; }
      if (!/^\d{10}$/.test(phone)) { setError('Enter a valid 10-digit mobile number'); return; }
      if (!gender) { setError('Select your gender'); return; }
      if (dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) { setError('Use YYYY-MM-DD for date of birth'); return; }
    }
    setError('');
    setBusy(true);
    try {
      if (mode === 'signin') await signIn(normalizedEmail, password);
      else if (gender) await signUp({
          email: normalizedEmail,
          password,
          name: name.trim(),
          gender,
          phone,
          ...(dateOfBirth ? { dateOfBirth } : {}),
        });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      router.replace('/(tabs)/home' as never);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to authenticate. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.6}>
          <ArrowLeft size={22} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>

        <View style={styles.brand}>
          <View style={styles.logo}><ShoppingBasket size={22} color="#fff" strokeWidth={1.9} /></View>
          <Text style={styles.brandName}>GharKart</Text>
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>{mode === 'signin' ? 'Welcome back' : 'Create your account'}</Text>
          <Text style={styles.sub}>{mode === 'signin' ? 'Sign in to shop your daily essentials' : 'A few details and your home is stocked'}</Text>

          {mode === 'signup' ? (
            <>
              <TextInput style={styles.input} placeholder="Full name" placeholderTextColor={C.faint} value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" />
              <TextInput style={styles.input} placeholder="Mobile number" placeholderTextColor={C.faint} value={phone} onChangeText={value => setPhone(value.replace(/\D/g, '').slice(0, 10))} keyboardType="phone-pad" maxLength={10} autoComplete="tel" />
              <View style={styles.genderRow}>
                {(['FEMALE', 'MALE'] as const).map(option => (
                  <TouchableOpacity key={option} style={[styles.genderOption, gender === option && styles.genderSelected]} onPress={() => setGender(option)} activeOpacity={0.8}>
                    <Text style={[styles.genderText, gender === option && styles.genderTextSelected]}>{option === 'FEMALE' ? 'Female' : 'Male'}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput style={styles.input} placeholder="Date of birth (YYYY-MM-DD, optional)" placeholderTextColor={C.faint} value={dateOfBirth} onChangeText={setDateOfBirth} autoCapitalize="none" />
            </>
          ) : null}

          <TextInput style={styles.input} placeholder="Email address" placeholderTextColor={C.faint} value={email} onChangeText={value => { setEmail(value); setError(''); }} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
          <TextInput style={styles.input} placeholder="Password" placeholderTextColor={C.faint} value={password} onChangeText={value => { setPassword(value); setError(''); }} secureTextEntry autoCapitalize="none" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} textContentType={mode === 'signin' ? 'password' : 'newPassword'} />
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity style={[styles.cta, busy && styles.ctaBusy]} onPress={submit} disabled={busy} activeOpacity={0.85}>
            {busy ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.ctaText}>{mode === 'signin' ? 'Sign In' : 'Create Account'}</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={styles.modeSwitch} onPress={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); }} activeOpacity={0.7}>
            <Text style={styles.modeSwitchText}>{mode === 'signin' ? 'New to GharKart? ' : 'Already have an account? '}<Text style={styles.modeSwitchAction}>{mode === 'signin' ? 'Create account' : 'Sign in'}</Text></Text>
          </TouchableOpacity>

          <View style={styles.trust}>
            <ShieldCheck size={13} color={C.primary} strokeWidth={2.2} />
            <Text style={styles.trustText}>Your account details are kept secure.</Text>
          </View>
        </View>
        <Text style={styles.foot}>By continuing you agree to our Terms & Privacy Policy</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flexGrow: 1, paddingHorizontal: 26, paddingBottom: 30 },
  back: { marginTop: 58, width: 42, height: 42, borderRadius: 14, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 34 },
  logo: { width: 40, height: 40, borderRadius: 13, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: 20, fontWeight: '900', color: C.ink },
  body: { marginTop: 46 },
  title: { fontSize: 27, fontWeight: '900', color: C.ink },
  sub: { fontSize: 14, color: C.sub, marginTop: 8, lineHeight: 20 },
  input: { height: 56, backgroundColor: C.bg, borderRadius: 14, paddingHorizontal: 15, marginTop: 13, borderWidth: 1.2, borderColor: C.line, color: C.ink, fontSize: 15 },
  genderRow: { flexDirection: 'row', gap: 10, marginTop: 13 },
  genderOption: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1.2, borderColor: C.line, backgroundColor: C.bg },
  genderSelected: { borderColor: C.primary, backgroundColor: C.primarySoft },
  genderText: { color: C.sub, fontSize: 14, fontWeight: '700' },
  genderTextSelected: { color: C.primary },
  error: { color: C.danger, fontSize: 12.5, marginTop: 10, fontWeight: '600' },
  cta: {
    backgroundColor: C.primary, borderRadius: 14, height: 56, alignItems: 'center', justifyContent: 'center', marginTop: 22,
    shadowColor: C.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.22, shadowRadius: 14, elevation: 6,
  },
  ctaBusy: { opacity: 0.75 },
  ctaText: { color: '#fff', fontSize: 15.5, fontWeight: '800' },
  modeSwitch: { alignItems: 'center', marginTop: 20, paddingVertical: 6 },
  modeSwitchText: { color: C.sub, fontSize: 13, fontWeight: '600' },
  modeSwitchAction: { color: C.primary, fontWeight: '800' },
  trust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 16 },
  trustText: { fontSize: 12, color: C.sub },
  foot: { alignSelf: 'center', fontSize: 11.5, color: C.faint, textAlign: 'center', paddingHorizontal: 10, marginTop: 28 },
});
