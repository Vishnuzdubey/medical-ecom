import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Pressable } from 'react-native';
import { router, Stack } from 'expo-router';
import { ChevronRight, ShieldCheck, Store, Package } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import C from '@/constants/colors';
import { BRAND } from '@/constants/brand';
import { LogoMark } from '@/components/Logo';
import { useStore } from '@/store/StoreContext';

const { width } = Dimensions.get('window');

interface Slide { icon: LucideIcon; tint: string; soft: string; title: string; sub: string; }
const SLIDES: Slide[] = [
  { icon: Store, tint: C.primary, soft: C.primarySoft, title: 'Shop local, shop fresh', sub: 'Products listed live by verified shopkeepers in your neighbourhood.' },
  { icon: Package, tint: C.blue, soft: C.blueSoft, title: 'Everything in one cart', sub: 'Browse every category and add products straight from the shop shelves.' },
  { icon: ShieldCheck, tint: C.accent, soft: C.accentSoft, title: 'Track every order', sub: 'Follow your order from confirmation to delivery, right inside the app.' },
];

export default function Onboarding() {
  const { completeOnboarding } = useStore();
  const listRef = useRef<ScrollView>(null);
  const [page, setPage] = useState(0);

  const go = (p: number) => {
    listRef.current?.scrollTo({ x: p * width, animated: true });
    setPage(p);
  };

  const finish = () => {
    completeOnboarding();
    router.replace('/login' as never);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.brandBar}>
        <LogoMark size={34} radius={11} />
        <Text style={styles.brandText}>{BRAND.name}</Text>
      </View>
      <TouchableOpacity style={styles.skip} onPress={finish} activeOpacity={0.6}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <ScrollView
        ref={listRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        style={{ flex: 1 }}
      >
        {SLIDES.map((s, i) => (
          <View key={i} style={[styles.slide, { width }]}>
            <View style={[styles.art, { backgroundColor: s.soft }]}>
              <View style={styles.artHalo} />
              <s.icon size={86} color={s.tint} strokeWidth={1.3} />
            </View>
            <Text style={styles.title}>{s.title}</Text>
            <Text style={styles.sub}>{s.sub}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <Pressable key={i} onPress={() => go(i)} style={[styles.dot, i === page && styles.dotActive]} />
          ))}
        </View>
        <TouchableOpacity style={styles.cta} onPress={() => (page < SLIDES.length - 1 ? go(page + 1) : finish())} activeOpacity={0.85}>
          <Text style={styles.ctaText}>{page < SLIDES.length - 1 ? 'Next' : 'Get Started'}</Text>
          <ChevronRight size={18} color="#fff" strokeWidth={2.6} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  brandBar: {
    position: 'absolute', top: 52, left: 22, zIndex: 10,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  brandText: { fontSize: 14.5, fontWeight: '900', color: C.ink, letterSpacing: -0.3 },
  skip: { position: 'absolute', top: 54, right: 22, zIndex: 10, padding: 8 },
  skipText: { fontSize: 14, fontWeight: '700', color: C.sub },
  slide: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingBottom: 80 },
  art: {
    width: 220, height: 220, borderRadius: 64, alignItems: 'center', justifyContent: 'center', marginBottom: 44,
  },
  artHalo: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    borderWidth: 1.5, borderColor: 'rgba(11,122,67,0.10)',
  },
  title: { fontSize: 26, fontWeight: '900', color: C.ink, textAlign: 'center', letterSpacing: -0.5 },
  sub: { fontSize: 14.5, color: C.sub, textAlign: 'center', marginTop: 12, lineHeight: 22 },
  footer: { paddingHorizontal: 24, paddingBottom: 44, gap: 22 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 7 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#D8D4C9' },
  dotActive: { width: 22, backgroundColor: C.primary },
  cta: {
    flexDirection: 'row', backgroundColor: C.primary, borderRadius: 18, height: 56,
    alignItems: 'center', justifyContent: 'center', gap: 4,
    shadowColor: C.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 16, elevation: 8,
  },
  ctaText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
