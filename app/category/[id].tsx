import LiveProductCard from '@/components/LiveProductCard';
import { EmptyState } from '@/components/ui';
import C from '@/constants/colors';
import { useLiveCatalog } from '@/hooks/useLiveCatalog';
import { sortLiveProducts } from '@/services/catalog-view';
import { useStore } from '@/store/StoreContext';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ArrowDownUp, ArrowLeft, Package } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  const { token } = useStore();
  const [sort, setSort] = useState<string>('relevance');
  const { products, categoriesById, isLoading, isError, errorMessage, refetch } = useLiveCatalog();

  const category = id ? categoriesById[id] : undefined;
  const items = useMemo(
    () => sortLiveProducts(products.filter(product => product.categoryId === id), sort),
    [products, id, sort],
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>{category?.title ?? 'Products'}</Text>
          <Text style={styles.sub}>{items.length} product{items.length === 1 ? '' : 's'} · live from our shops</Text>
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

      {isLoading ? (
        <View style={styles.state}><ActivityIndicator color={C.primary} /><Text style={styles.stateText}>Loading products</Text></View>
      ) : !token ? (
        <EmptyState title="Sign in to view products" sub="Your account is needed to load this category." actionLabel="Sign In" onAction={() => router.replace('/login' as never)} />
      ) : isError ? (
        <EmptyState title="Products didn’t load" sub={errorMessage} actionLabel="Try Again" onAction={refetch} />
      ) : !category ? (
        <EmptyState title="Category not found" sub="This category may no longer be available." actionLabel="Browse Categories" onAction={() => router.replace('/(tabs)/categories' as never)} />
      ) : items.length === 0 ? (
        <EmptyState icon={<Package size={30} color={C.primary} strokeWidth={1.8} />} title="No products yet" sub="There are no products in this category right now." actionLabel="Go Back" onAction={() => router.back()} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
          <View style={styles.productGrid}>
            {items.map(product => (
              <View key={product.id} style={{ width: '47.5%' }}>
                <LiveProductCard product={product} />
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  stateText: { color: C.sub, fontSize: 13, fontWeight: '600' },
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
  productGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
