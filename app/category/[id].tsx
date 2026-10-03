import ProductCard from '@/components/ProductCard';
import { EmptyState, RatingChip } from '@/components/ui';
import C from '@/constants/colors';
import { CATEGORIES, PRODUCTS_BY_CAT } from '@/data/catalog';
import type { InventoryItem } from '@/services/inventory';
import { getCategoryItems, getInventoryCategories } from '@/services/inventory';
import { useStore } from '@/store/StoreContext';
import type { CategoryId, Product } from '@/types';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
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
  const { token, user, hydrated } = useStore();
  const [sort, setSort] = useState<string>('relevance');
  const staticCategory = CATEGORIES.find(c => c.id === id);
  const categoriesQuery = useQuery({
    queryKey: ['inventory', 'categories', user?.id],
    queryFn: () => getInventoryCategories(token!),
    enabled: hydrated && !!token && !staticCategory,
  });
  const itemsQuery = useQuery({
    queryKey: ['inventory', 'category-items', user?.id, id],
    queryFn: () => getCategoryItems(token!, id ?? ''),
    enabled: hydrated && !!token && !!id && !staticCategory,
  });
  const apiCategory = categoriesQuery.data?.find(category => category.id === id);
  const cat = staticCategory;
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

  const inventoryItems = useMemo(() => {
    const list = [...(itemsQuery.data ?? [])];
    if (sort === 'price-asc') list.sort((a, b) => itemPrice(a) - itemPrice(b));
    if (sort === 'price-desc') list.sort((a, b) => itemPrice(b) - itemPrice(a));
    if (sort === 'rating') list.sort((a, b) => (b.defaultVariant?.averageRating ?? 0) - (a.defaultVariant?.averageRating ?? 0));
    if (sort === 'discount') list.sort((a, b) => itemDiscount(b) - itemDiscount(a));
    return list;
  }, [itemsQuery.data, sort]);

  const inventoryMode = !staticCategory;
  const loading = inventoryMode && (!hydrated || categoriesQuery.isLoading || itemsQuery.isLoading);
  const loadError = categoriesQuery.error ?? itemsQuery.error;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>{cat?.name ?? apiCategory?.title ?? 'Products'}</Text>
          <Text style={styles.sub}>{inventoryMode ? `${inventoryItems.length} products` : `${items.length} products · Best price guaranteed`}</Text>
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

      {loading ? (
        <View style={styles.state}><ActivityIndicator color={C.primary} /><Text style={styles.stateText}>Loading products</Text></View>
      ) : inventoryMode && !token ? (
        <EmptyState title="Sign in to view products" sub="Your account is needed to load this category." actionLabel="Sign In" onAction={() => router.replace('/login' as never)} />
      ) : loadError ? (
        <EmptyState title="Products didn’t load" sub={loadError.message} actionLabel="Try Again" onAction={() => { void Promise.all([categoriesQuery.refetch(), itemsQuery.refetch()]); }} />
      ) : inventoryMode && !apiCategory ? (
        <EmptyState title="Category not found" sub="This category may no longer be available." actionLabel="Browse Categories" onAction={() => router.replace('/(tabs)/categories' as never)} />
      ) : inventoryMode && inventoryItems.length === 0 ? (
        <EmptyState icon={<Package size={30} color={C.primary} strokeWidth={1.8} />} title="No products yet" sub="There are no products in this category right now." actionLabel="Go Back" onAction={() => router.back()} />
      ) : !inventoryMode && items.length === 0 ? (
          <EmptyState
            icon={cat ? <cat.icon size={30} color={C.primary} strokeWidth={1.8} /> : <FallbackIcon size={30} color={C.primary} strokeWidth={1.8} />}
            title="Nothing here yet"
            sub="We're stocking this shelf. Check back soon!"
            actionLabel="Go Back"
            onAction={() => router.back()}
          />
      ) : inventoryMode ? (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
          <View style={styles.productGrid}>
            {inventoryItems.map(item => <InventoryItemCard key={item.id} item={item} />)}
          </View>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {items.map(p => (
              <View key={p.id} style={{ width: '47.5%' }}>
                <ProductCard product={p} />
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

function itemPrice(item: InventoryItem): number {
  return Number(item.defaultVariant?.sellingPrice ?? 0) || 0;
}

function itemDiscount(item: InventoryItem): number {
  const mrp = Number(item.defaultVariant?.mrp ?? 0) || 0;
  const price = itemPrice(item);
  return mrp > 0 ? (mrp - price) / mrp : 0;
}

function InventoryItemCard({ item }: { item: InventoryItem }) {
  const variant = item.defaultVariant;
  const price = itemPrice(item);
  const mrp = Number(variant?.mrp ?? 0) || 0;
  const image = item.featuredImage || item.images[0] || variant?.images[0];
  const discount = itemDiscount(item);

  return (
    <TouchableOpacity style={styles.inventoryCard} activeOpacity={0.85} onPress={() => router.push(`/product/${item.id}` as never)}>
      <View style={styles.productImage}>
        {image ? <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" transition={160} accessibilityLabel={item.title} /> : <Package size={30} color={C.primary} strokeWidth={1.6} />}
        {discount > 0 ? <View style={styles.discountBadge}><Text style={styles.discountText}>{Math.round(discount * 100)}% OFF</Text></View> : null}
      </View>
      <Text style={styles.shopName} numberOfLines={1}>{item.shopkeeper.shopname}</Text>
      <Text style={styles.productName} numberOfLines={2}>{item.title}</Text>
      <Text style={styles.variantName} numberOfLines={1}>{variant?.name ?? item.unit}</Text>
      {variant && typeof variant.averageRating === 'number' && variant.averageRating > 0 ? <RatingChip rating={variant.averageRating} reviews={variant.totalReviews} small /> : null}
      <Text style={styles.productDescription} numberOfLines={2}>{item.shortDescription}</Text>
      {variant ? (
        <View style={styles.priceLine}>
          <Text style={styles.price}>₹{price.toLocaleString('en-IN')}</Text>
          {mrp > price ? <Text style={styles.mrp}>₹{mrp.toLocaleString('en-IN')}</Text> : null}
        </View>
      ) : <Text style={styles.priceUnavailable}>Price unavailable</Text>}
      <Text style={[styles.stock, variant && variant.stockQty <= 0 && styles.outOfStock]}>{variant && variant.stockQty > 0 ? `${variant.stockQty} in stock` : item.availability}</Text>
    </TouchableOpacity>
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
  inventoryCard: { width: '47.5%', backgroundColor: '#fff', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: C.line },
  productImage: { width: '100%', aspectRatio: 1, borderRadius: 6, overflow: 'hidden', backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  discountBadge: { position: 'absolute', top: 7, left: 7, backgroundColor: C.accent, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 3 },
  discountText: { color: '#fff', fontSize: 9, fontWeight: '800' },
  shopName: { fontSize: 9.5, fontWeight: '800', color: C.faint, marginTop: 8, textTransform: 'uppercase' },
  productName: { fontSize: 13, fontWeight: '700', color: C.ink, lineHeight: 18, marginTop: 3, minHeight: 36 },
  variantName: { fontSize: 10.5, color: C.sub, marginTop: 2 },
  productDescription: { fontSize: 10.5, color: C.sub, lineHeight: 14, marginTop: 5, minHeight: 28 },
  priceLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  price: { fontSize: 14, fontWeight: '800', color: C.ink },
  priceUnavailable: { fontSize: 11, color: C.faint, fontWeight: '600', marginTop: 8 },
  mrp: { fontSize: 10.5, color: C.faint, textDecorationLine: 'line-through' },
  stock: { fontSize: 10, color: C.primary, fontWeight: '700', marginTop: 4, textTransform: 'capitalize' },
  outOfStock: { color: C.danger },
});
