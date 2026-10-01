import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Zap, Timer, PackageCheck, Bike, Search } from 'lucide-react-native';
import C from '@/constants/colors';
import { QUICK_PRODUCTS, CATEGORIES } from '@/data/catalog';
import ProductCard from '@/components/ProductCard';
import { Skeleton } from '@/components/ui';
import type { Product } from '@/types';

const STEPS = [
  { icon: Search, title: 'Pick your items', sub: 'From 2,000+ express products' },
  { icon: PackageCheck, title: 'Packed in minutes', sub: 'Dark store right in your area' },
  { icon: Bike, title: 'At your door in 10 min', sub: 'Rain or shine, hot or cold' },
];

export default function QuickDeliveryScreen() {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState<string>('all');

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  const quickCats = useMemo(() => {
    const ids = Array.from(new Set(QUICK_PRODUCTS.map(p => p.category)));
    return CATEGORIES.filter(c => ids.includes(c.id));
  }, []);

  const items = useMemo<Product[]>(
    () => (cat === 'all' ? QUICK_PRODUCTS : QUICK_PRODUCTS.filter(p => p.category === cat)),
    [cat],
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />

      {/* Dark hero header */}
      <View style={[styles.hero, { paddingTop: insets.top + 10 }]}>
        <View style={styles.heroRow}>
          <View style={styles.heroIcon}><Zap size={19} color={C.gold} fill={C.gold} strokeWidth={0} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>Express Delivery</Text>
            <Text style={styles.heroSub}>Essentials at your door in 10 minutes</Text>
          </View>
          <View style={styles.etaChip}>
            <Timer size={12} color={C.gold} strokeWidth={2.4} />
            <Text style={styles.etaText}>~10 min</Text>
          </View>
        </View>
        <View style={styles.heroStats}>
          <View style={styles.stat}><Text style={styles.statNum}>2,000+</Text><Text style={styles.statLbl}>products</Text></View>
          <View style={[styles.stat, styles.statMid]}><Text style={styles.statNum}>₹0</Text><Text style={styles.statLbl}>above ₹199</Text></View>
          <View style={styles.stat}><Text style={styles.statNum}>6 AM–1 AM</Text><Text style={styles.statLbl}>open daily</Text></View>
        </View>
      </View>

      {/* Category chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 14 }}>
        <Chip label="All" active={cat === 'all'} onPress={() => setCat('all')} />
        {quickCats.map(c => <Chip key={c.id} label={c.name.split(' & ')[0]} active={cat === c.id} onPress={() => setCat(c.id)} />)}
      </ScrollView>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} w={'47%' as `${number}%`} h={252} r={16} />)}
          </View>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {items.map(p => (
              <View key={p.id} style={{ width: '47.5%' }}>
                <ProductCard product={p} />
              </View>
            ))}
          </View>
        )}

        {/* How it works */}
        <View style={styles.howCard}>
          <Text style={styles.howTitle}>How Express works</Text>
          {STEPS.map((s, i) => (
            <View key={s.title} style={styles.stepRow}>
              <View style={styles.stepNumWrap}>
                <View style={styles.stepIcon}><s.icon size={15} color={C.blue} strokeWidth={2.1} /></View>
                <Text style={styles.stepNum}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>{s.title}</Text>
                <Text style={styles.stepSub}>{s.sub}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.chipActive]} activeOpacity={0.7}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  hero: {
    backgroundColor: C.dark, paddingHorizontal: 18, paddingBottom: 18,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroIcon: {
    width: 44, height: 44, borderRadius: 15, backgroundColor: 'rgba(250,204,21,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  heroTitle: { color: '#fff', fontSize: 20, fontWeight: '900', letterSpacing: -0.4 },
  heroSub: { color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 2 },
  etaChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(250,204,21,0.12)',
    paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999,
  },
  etaText: { color: C.gold, fontWeight: '800', fontSize: 12 },
  heroStats: { flexDirection: 'row', marginTop: 16, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, padding: 12 },
  stat: { flex: 1, alignItems: 'center' },
  statMid: { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.1)', borderRightWidth: 1, borderRightColor: 'rgba(255,255,255,0.1)' },
  statNum: { color: '#fff', fontWeight: '900', fontSize: 14 },
  statLbl: { color: 'rgba(255,255,255,0.55)', fontSize: 10, marginTop: 2, fontWeight: '600' },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line },
  chipActive: { backgroundColor: C.dark, borderColor: C.dark },
  chipText: { fontSize: 12.5, fontWeight: '700', color: C.sub },
  chipTextActive: { color: '#fff' },
  howCard: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginTop: 20, borderWidth: 1, borderColor: C.line },
  howTitle: { fontSize: 15, fontWeight: '800', color: C.ink, marginBottom: 14 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  stepNumWrap: { position: 'relative' },
  stepIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.blueSoft, alignItems: 'center', justifyContent: 'center' },
  stepNum: {
    position: 'absolute', top: -5, right: -5, width: 17, height: 17, borderRadius: 9,
    backgroundColor: C.blue, color: '#fff', fontSize: 9.5, fontWeight: '900',
    textAlign: 'center', lineHeight: 17, overflow: 'hidden', borderWidth: 2, borderColor: '#fff',
  },
  stepTitle: { fontSize: 13.5, fontWeight: '800', color: C.ink },
  stepSub: { fontSize: 11.5, color: C.sub, marginTop: 1 },
});
