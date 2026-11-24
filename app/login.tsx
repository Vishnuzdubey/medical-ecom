import { LogoWordmark } from '@/components/Logo';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { ArrowLeft, ShieldCheck } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, type TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Login() {
  const { signIn, signUp } = useStore();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [shopname, setShopname] = useState('');
  const [gender, setGender] = useState<'MALE' | 'FEMALE' | null>(null);
  const [signupStep, setSignupStep] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const scrollToFocusedInput = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 180);
  };

  const scrollToTop = () => scrollViewRef.current?.scrollTo({ y: 0, animated: true });

  const validateSignupStep = (step: number) => {
    if (step === 0) {
      if (!name.trim()) { setError('Enter your name'); return false; }
      if (!/^\d{10}$/.test(phone)) { setError('Enter a valid 10-digit mobile number'); return false; }
      if (!gender) { setError('Select your gender'); return false; }
    } else {
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) { setError('Enter a valid email address'); return false; }
      if (!password) { setError('Enter your password'); return false; }
    }
    return true;
  };

  const goBack = () => {
    if (mode === 'signup' && signupStep > 0) {
      setSignupStep(current => current - 1);
      setError('');
      scrollToTop();
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/home' as never);
  };

  const submit = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (mode === 'signup') {
      if (!validateSignupStep(signupStep)) return;
      if (signupStep < 1) {
        setError('');
        setSignupStep(current => current + 1);
        scrollToTop();
        return;
      }
    } else {
      if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) { setError('Enter a valid email address'); return; }
      if (!password) { setError('Enter your password'); return; }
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
          profileimage: 'https://example.com/images/profile-placeholder.jpg',
          ...(shopname.trim() ? { shopname: shopname.trim() } : {}),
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={insets.top}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 36 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
      >
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Go back" style={[styles.back, { marginTop: insets.top + 12 }]} onPress={goBack} activeOpacity={0.6}>
          <ArrowLeft size={22} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>

        <View style={styles.brand}>
          <LogoWordmark size={40} textSize={20} />
          <View style={styles.brandBadge}>
            <ShieldCheck size={12} color={C.primary} strokeWidth={2.2} />
            <Text style={styles.brandBadgeText}>SECURE SHOPPING</Text>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>
            {mode === 'signin'
              ? 'Welcome back'
              : ['Your details', 'Create your account'][signupStep]}
          </Text>
          <Text style={styles.sub}>
            {mode === 'signin'
              ? 'Sign in to shop your daily essentials'
              : ['Tell us a little about yourself.', 'Add your login details to finish signing up.'][signupStep]}
          </Text>

          {mode === 'signup' ? (
            <>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>STEP {signupStep + 1} OF 2</Text>
                <View style={styles.progressTrack}>
                  {[0, 1].map(step => <View key={step} style={[styles.progressSegment, step <= signupStep && styles.progressActive]} />)}
                </View>
              </View>
              <View style={styles.formSection}>
                {signupStep === 0 ? (
                  <>
                    <FormField label="Full name" placeholder="Enter your full name" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" />
                    <FormField label="Mobile number" placeholder="10-digit mobile number" value={phone} onChangeText={value => setPhone(value.replace(/\D/g, '').slice(0, 10))} keyboardType="phone-pad" maxLength={10} autoComplete="tel" />
                    <FormField label="Shop name (optional)" placeholder="Enter your shop name" value={shopname} onChangeText={setShopname} autoCapitalize="words" />
                    <Text style={styles.fieldLabel}>Gender</Text>
                    <View style={styles.genderRow}>
                      {(['FEMALE', 'MALE'] as const).map(option => (
                        <TouchableOpacity key={option} style={[styles.genderOption, gender === option && styles.genderSelected]} onPress={() => setGender(option)} activeOpacity={0.8}>
                          <Text style={[styles.genderText, gender === option && styles.genderTextSelected]}>{option === 'FEMALE' ? 'Female' : 'Male'}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </>
                ) : null}
                {signupStep === 1 ? (
                  <>
                    <FormField label="Email address" placeholder="you@example.com" value={email} onChangeText={value => { setEmail(value); setError(''); }} onFocus={scrollToFocusedInput} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" returnKeyType="next" />
                    <FormField label="Password" placeholder="Create a password" value={password} onChangeText={value => { setPassword(value); setError(''); }} onFocus={scrollToFocusedInput} secureTextEntry autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" returnKeyType="done" onSubmitEditing={submit} />
                    <View style={styles.securityNote}>
                      <ShieldCheck size={15} color={C.primary} strokeWidth={2.2} />
                      <Text style={styles.trustText}>Your details are encrypted and kept secure.</Text>
                    </View>
                  </>
                ) : null}
              </View>
            </>
          ) : null}

          {mode === 'signin' ? (
            <View style={styles.formSection}>
              <FormField label="Email address" placeholder="you@example.com" value={email} onChangeText={value => { setEmail(value); setError(''); }} onFocus={scrollToFocusedInput} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" returnKeyType="next" />
              <FormField label="Password" placeholder="Enter your password" value={password} onChangeText={value => { setPassword(value); setError(''); }} onFocus={scrollToFocusedInput} secureTextEntry autoCapitalize="none" autoComplete="current-password" textContentType="password" returnKeyType="done" onSubmitEditing={submit} />
            </View>
          ) : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}

          {mode === 'signup' && signupStep > 0 ? (
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.backStep} onPress={goBack} activeOpacity={0.75}>
                <Text style={styles.backStepText}>Back</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.cta, styles.stepCta, busy && styles.ctaBusy]} onPress={submit} disabled={busy} activeOpacity={0.85}>
                {busy ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.ctaText}>Create account</Text>}
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={[styles.cta, busy && styles.ctaBusy]} onPress={submit} disabled={busy} activeOpacity={0.85}>
              {busy ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.ctaText}>{mode === 'signin' ? 'Sign In' : 'Continue'}</Text>}
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.modeSwitch} onPress={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setSignupStep(0); setError(''); scrollToTop(); }} activeOpacity={0.7}>
            <Text style={styles.modeSwitchText}>{mode === 'signin' ? 'New to Manav Sewa Ecart? ' : 'Already have an account? '}<Text style={styles.modeSwitchAction}>{mode === 'signin' ? 'Create account' : 'Sign in'}</Text></Text>
          </TouchableOpacity>

          {mode === 'signin' ? (
            <View style={styles.trust}>
              <ShieldCheck size={13} color={C.primary} strokeWidth={2.2} />
              <Text style={styles.trustText}>Your account details are kept secure.</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.foot}>By continuing you agree to our Terms & Privacy Policy</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function FormField({ label, ...inputProps }: { label: string } & TextInputProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        {...inputProps}
        style={styles.input}
        placeholderTextColor={C.faint}
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flexGrow: 1, paddingHorizontal: 22 },
  back: { width: 42, height: 42, borderRadius: 14, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24 },
  brandBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20, backgroundColor: C.primarySoft },
  brandBadgeText: { color: C.primary, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  body: { marginTop: 28 },
  title: { fontSize: 29, fontWeight: '900', color: C.ink, letterSpacing: -0.7 },
  sub: { fontSize: 14, color: C.sub, marginTop: 7, lineHeight: 21 },
  progressHeader: { marginTop: 25, marginBottom: 8 },
  progressLabel: { color: C.sub, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  progressTrack: { flexDirection: 'row', gap: 7, marginTop: 10 },
  progressSegment: { flex: 1, height: 3, borderRadius: 2, backgroundColor: C.line },
  progressActive: { backgroundColor: C.primary },
  formSection: { marginTop: 15 },
  field: { marginTop: 16 },
  fieldLabel: { color: C.ink, fontSize: 12, fontWeight: '700', marginBottom: 4 },
  input: { height: 42, paddingHorizontal: 1, borderBottomWidth: 1, borderColor: C.line, color: C.ink, fontSize: 15 },
  genderRow: { flexDirection: 'row', gap: 10, marginTop: 2 },
  genderOption: { flex: 1, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 21, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff' },
  genderSelected: { borderColor: C.primary, backgroundColor: C.primarySoft },
  genderText: { color: C.sub, fontSize: 14, fontWeight: '700' },
  genderTextSelected: { color: C.primary },
  securityNote: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 24 },
  error: { color: C.danger, fontSize: 12.5, marginTop: 10, fontWeight: '600' },
  cta: {
    backgroundColor: C.primary, borderRadius: 14, height: 56, alignItems: 'center', justifyContent: 'center', marginTop: 22,
    shadowColor: C.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.22, shadowRadius: 14, elevation: 6,
  },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  backStep: { height: 54, paddingHorizontal: 22, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line },
  backStepText: { color: C.ink, fontSize: 14, fontWeight: '700' },
  stepCta: { flex: 1, marginTop: 0 },
  ctaBusy: { opacity: 0.75 },
  ctaText: { color: '#fff', fontSize: 15.5, fontWeight: '800' },
  modeSwitch: { alignItems: 'center', marginTop: 18, paddingVertical: 6 },
  modeSwitchText: { color: C.sub, fontSize: 13, fontWeight: '600' },
  modeSwitchAction: { color: C.primary, fontWeight: '800' },
  trust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 16 },
  trustText: { fontSize: 12, color: C.sub },
  foot: { alignSelf: 'center', fontSize: 11.5, color: C.faint, textAlign: 'center', paddingHorizontal: 10, marginTop: 28 },
});
