import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { ArrowLeft, ArrowDownUp, Package } from 'lucide-react-native';
import C from '@/constants/colors';
import { CATEGORIES, PRODUCTS_BY_CAT } from '@/data/catalog';
import ProductCard from '@/components/ProductCard';
import { EmptyState } from '@/components/ui';
import type { CategoryId, Product } from '@/types';

const SORTS = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'price-asc', label: 'Price ↑' },
  { id: 'price-desc', label: 'Price ↓' },
  { id: 'rating', label: 'Top Rated' },
  { id: 'discount', label: 'Biggest Discount' },
] as const;

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [sort, setSort] = useState<string>('relevance');
  const cat = CATEGORIES.find(c => c.id === id);
  const FallbackIcon = Package;

  const items = useMemo<Product[]>(() => {
    const list = PRODUCTS_BY_CAT((id ?? '') as CategoryId);
    const sorted = [...list];
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    if (sort === 'discount') sorted.sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp);
    return sorted;
  }, [id, sort]);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>{cat?.name ?? 'Products'}</Text>
          <Text style={styles.sub}>{items.length} products · Best price guaranteed</Text>
        </View>
      </View>

      <View style={styles.sortRow}>
        <View style={styles.sortLabelWrap}>
          <ArrowDownUp size={12} color={C.sub} strokeWidth={2.4} />
          <Text style={styles.sortLabel}>SORT</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {SORTS.map(s => (
            <TouchableOpacity key={s.id} onPress={() => setSort(s.id)} style={[styles.sortChip, sort === s.id && styles.sortChipActive]} activeOpacity={0.7}>
              <Text style={[styles.sortText, sort === s.id && styles.sortTextActive]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
        {items.length === 0 ? (
          <EmptyState
            icon={cat ? <cat.icon size={30} color={C.primary} strokeWidth={1.8} /> : <FallbackIcon size={30} color={C.primary} strokeWidth={1.8} />}
            title="Nothing here yet"
            sub="We're stocking this shelf. Check back soon!"
            actionLabel="Go Back"
            onAction={() => router.back()}
          />
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {items.map(p => (
              <View key={p.id} style={{ width: '47.5%' }}>
                <ProductCard product={p} />
              </View>
            ))}
          </View>
        )}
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
  sortRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line, borderBottomWidth: 1, borderBottomColor: C.line,
  },
  sortLabelWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sortLabel: { fontSize: 10, fontWeight: '800', color: C.faint, letterSpacing: 0.8 },
  sortChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line },
  sortChipActive: { backgroundColor: C.dark, borderColor: C.dark },
  sortText: { fontSize: 12, fontWeight: '700', color: C.sub },
  sortTextActive: { color: '#fff' },
});
