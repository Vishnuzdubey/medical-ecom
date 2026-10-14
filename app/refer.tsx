import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { ArrowLeft, Gift, Share2, Copy, Coins, UserPlus, PartyPopper } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import C from '@/constants/colors';

const STEPS = [
  { icon: Share2, title: 'Share your code', sub: 'Send MANAV2026 to friends & family' },
  { icon: UserPlus, title: 'Friend places first order', sub: 'They get ₹100 off instantly' },
  { icon: Coins, title: 'You earn ₹100', sub: 'Credited as Manav Sawa Ecart wallet cash' },
];

export default function ReferScreen() {
  const insets = useSafeAreaInsets();

  const share = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    Share.share({ message: 'Shop groceries on Manav Sawa Ecart — use my code MANAV2026 and get ₹100 off your first order! 🛒' }).catch(() => {});
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <Text style={styles.title}>Refer & Earn</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}><Gift size={30} color={C.gold} strokeWidth={1.8} /></View>
          <Text style={styles.heroTitle}>Give ₹100, Get ₹100</Text>
          <Text style={styles.heroSub}>Your friend saves on their first order, you earn wallet cash on delivery.</Text>

          <View style={styles.codeCard}>
            <View>
              <Text style={styles.codeLabel}>YOUR REFERRAL CODE</Text>
              <Text style={styles.code}>GHAR2026</Text>
            </View>
            <View style={styles.codeIcon}><Copy size={16} color="#fff" strokeWidth={2.1} /></View>
          </View>

          <TouchableOpacity style={styles.shareBtn} onPress={share} activeOpacity={0.85}>
            <Share2 size={16} color={C.dark} strokeWidth={2.3} />
            <Text style={styles.shareText}>Share with Friends</Text>
          </TouchableOpacity>
        </View>

        {/* Steps */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>How it works</Text>
          {STEPS.map((s, i) => (
            <View key={s.title} style={styles.step}>
              <View style={styles.stepIcon}><s.icon size={16} color={C.primary} strokeWidth={2} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>{i + 1}. {s.title}</Text>
                <Text style={styles.stepSub}>{s.sub}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Earnings */}
        <View style={styles.earnings}>
          <View style={styles.earnIcon}><PartyPopper size={18} color={C.accent} strokeWidth={2} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.earnLabel}>Your referral earnings</Text>
            <Text style={styles.earnValue}>₹0</Text>
          </View>
          <Text style={styles.earnNote}>Earned cash applies automatically at checkout</Text>
        </View>

        <Text style={styles.terms}>
          Terms: ₹100 is credited to your wallet after the referred friend's first order is delivered. Wallet cash is valid for 90 days. Maximum 10 referrals per month.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 8 },
  back: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '900', color: C.ink, letterSpacing: -0.3 },
  hero: { backgroundColor: C.dark, borderRadius: 22, padding: 22, alignItems: 'center', marginTop: 6 },
  heroIcon: { width: 62, height: 62, borderRadius: 20, backgroundColor: 'rgba(250,204,21,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  heroTitle: { color: '#fff', fontSize: 21, fontWeight: '900', letterSpacing: -0.3 },
  heroSub: { color: 'rgba(255,255,255,0.6)', fontSize: 12, textAlign: 'center', marginTop: 7, lineHeight: 18 },
  codeCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%',
    backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: 14, marginTop: 18,
    borderWidth: 1.2, borderStyle: 'dashed', borderColor: 'rgba(250,204,21,0.4)',
  },
  codeLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 9, fontWeight: '900', letterSpacing: 1.2 },
  code: { color: C.gold, fontSize: 21, fontWeight: '900', letterSpacing: 2.5, marginTop: 4 },
  codeIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  shareBtn: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#fff', borderRadius: 14, paddingVertical: 13, paddingHorizontal: 24, marginTop: 16 },
  shareText: { color: C.dark, fontWeight: '800', fontSize: 13.5 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginTop: 16, borderWidth: 1, borderColor: C.line },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: C.ink, marginBottom: 14 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  stepIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  stepTitle: { fontSize: 13, fontWeight: '800', color: C.ink },
  stepSub: { fontSize: 11.5, color: C.sub, marginTop: 1 },
  earnings: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 18, padding: 16, marginTop: 12, borderWidth: 1, borderColor: C.line },
  earnIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: C.accentSoft, alignItems: 'center', justifyContent: 'center' },
  earnLabel: { fontSize: 11.5, color: C.sub, fontWeight: '700' },
  earnValue: { fontSize: 20, fontWeight: '900', color: C.ink, marginTop: 1 },
  earnNote: { fontSize: 10.5, color: C.faint, width: '100%', paddingLeft: 50, marginTop: 2, fontWeight: '600' },
  terms: { fontSize: 10.5, color: C.faint, lineHeight: 16, marginTop: 18, textAlign: 'center' },
});
