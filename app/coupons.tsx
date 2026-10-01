import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { ArrowLeft, Ticket, Check, Tag } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import C from '@/constants/colors';
import { COUPONS } from '@/data/catalog';
import { useStore } from '@/store/StoreContext';

export default function CouponsScreen() {
  const { couponCode, applyCoupon, totals } = useStore();
  const insets = useSafeAreaInsets();

  const eligible = (min: number) => totals.subtotal >= min;

  const toggle = (code: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    applyCoupon(couponCode === code ? null : code);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Coupons</Text>
          <Text style={styles.sub}>Apply & save on your order</Text>
        </View>
        <View style={styles.headIcon}><Ticket size={17} color={C.accent} strokeWidth={2.1} /></View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
        {COUPONS.map(cp => {
          const applied = couponCode === cp.code;
          const ok = eligible(cp.min);
          return (
            <View key={cp.code} style={[styles.card, applied && styles.cardApplied]}>
              <View style={styles.left}>
                <View style={styles.codeWrap}><Text style={styles.code}>{cp.code}</Text></View>
                <View style={styles.notchTop} /><View style={styles.notchBottom} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>{cp.label}</Text>
                <Text style={styles.desc}>{cp.desc}</Text>
                {!ok && cp.min > 0 && (
                  <Text style={styles.minNote}>Add ₹{(cp.min - totals.subtotal).toLocaleString('en-IN')} more to unlock</Text>
                )}
              </View>
              <TouchableOpacity
                style={[styles.btn, applied && styles.btnApplied, !ok && !applied && { opacity: 0.5 }]}
                onPress={() => ok || applied ? toggle(cp.code) : undefined}
                activeOpacity={0.75}
                disabled={!ok && !applied}
              >
                {applied ? <Check size={13} color="#fff" strokeWidth={3} /> : <Tag size={12} color={C.primary} strokeWidth={2.4} />}
                <Text style={[styles.btnText, applied && { color: '#fff' }]}>{applied ? 'Applied' : 'Apply'}</Text>
              </TouchableOpacity>
            </View>
          );
        })}

        <View style={styles.note}>
          <Text style={styles.noteText}>
            One coupon per order. Coupon discounts apply on the item total (after product discounts) and cannot be combined with other coupon codes.
          </Text>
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
  headIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: C.accentSoft, alignItems: 'center', justifyContent: 'center' },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16,
    marginBottom: 12, borderWidth: 1, borderColor: C.line, overflow: 'hidden',
  },
  cardApplied: { borderColor: C.primary, borderWidth: 1.4, backgroundColor: '#FBFEFB' },
  left: {
    width: 86, alignItems: 'center', justifyContent: 'center', paddingVertical: 18,
    backgroundColor: C.accentSoft, borderRightWidth: 1.2, borderRightColor: C.line,
  },
  codeWrap: { transform: [{ rotate: '-90deg' }] },
  code: { fontSize: 13, fontWeight: '900', color: C.accent, letterSpacing: 1 },
  notchTop: { position: 'absolute', top: -8, right: -8, width: 16, height: 16, borderRadius: 8, backgroundColor: C.bg },
  notchBottom: { position: 'absolute', bottom: -8, right: -8, width: 16, height: 16, borderRadius: 8, backgroundColor: C.bg },
  label: { fontSize: 14, fontWeight: '800', color: C.ink },
  desc: { fontSize: 11.5, color: C.sub, marginTop: 3, lineHeight: 16 },
  minNote: { fontSize: 10.5, color: C.accent, marginTop: 4, fontWeight: '700' },
  btn: {
    flexDirection: 'row', alignItems: 'center', gap: 5, marginRight: 13,
    borderWidth: 1.4, borderColor: C.primary, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
  },
  btnApplied: { backgroundColor: C.primary, borderColor: C.primary },
  btnText: { fontSize: 12, fontWeight: '800', color: C.primary },
  note: { marginTop: 10, paddingHorizontal: 8 },
  noteText: { fontSize: 11, color: C.faint, lineHeight: 17, textAlign: 'center' },
});
