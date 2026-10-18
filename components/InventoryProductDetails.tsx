import { EmptyState, RatingChip } from '@/components/ui';
import C from '@/constants/colors';
import { addServerCartItem } from '@/services/commerce';
import type { InventoryVariant } from '@/services/inventory';
import { getInventoryItem } from '@/services/inventory';
import { useStore } from '@/store/StoreContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router, Stack } from 'expo-router';
import { ArrowLeft, Check, Heart, Package, Share2, ShoppingCart } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function InventoryProductDetails({ itemId }: { itemId: string }) {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { token, user, toggleWishlist, wishlist } = useStore();
  const [variantId, setVariantId] = useState<string | null>(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [adding, setAdding] = useState(false);
  const [actionError, setActionError] = useState('');
  const itemQuery = useQuery({
    queryKey: ['inventory', 'item', itemId],
    queryFn: () => getInventoryItem(itemId, token ?? undefined),
    enabled: !!itemId,
  });
  const item = itemQuery.data;
  const variants = item?.variants ?? (item?.defaultVariant ? [item.defaultVariant] : []);
  const selectedVariant = variants.find(variant => variant.id === variantId)
    ?? variants.find(variant => variant.isDefault)
    ?? variants[0];
  const images = item ? [...new Set([item.featuredImage, ...item.images].filter((image): image is string => !!image))] : [];
  const wished = wishlist.includes(itemId);

  const addToCart = async () => {
    if (!token) {
      router.push('/login' as never);
      return;
    }
    if (!selectedVariant) {
      setActionError('This product has no available variants.');
      return;
    }
    if (selectedVariant.stockQty <= 0) {
      setActionError('This variant is currently out of stock.');
      return;
    }
    setAdding(true);
    setActionError('');
    try {
      await addServerCartItem(token, itemId, selectedVariant.id, 1);
      await queryClient.invalidateQueries({ queryKey: ['inventory', 'cart', user?.id] });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to add this product. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  if (itemQuery.isLoading) {
    return <View style={styles.state}><Stack.Screen options={{ headerShown: false }} /><ActivityIndicator color={C.primary} /><Text style={styles.stateText}>Loading product</Text></View>;
  }
  if (itemQuery.isError || !item) {
    return (
      <View style={styles.state}>
        <Stack.Screen options={{ headerShown: false }} />
        <EmptyState title="Product didn’t load" sub={itemQuery.error?.message ?? 'This product may no longer be available.'} actionLabel="Try Again" onAction={() => { void itemQuery.refetch(); }} />
      </View>
    );
  }

  const price = Number(selectedVariant?.sellingPrice ?? 0) || 0;
  const mrp = Number(selectedVariant?.mrp ?? 0) || 0;
  const discount = mrp > price && mrp > 0 ? Math.round((mrp - price) / mrp * 100) : 0;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          {images[imageIndex] ? <Image source={images[imageIndex]} style={StyleSheet.absoluteFill} contentFit="contain" transition={180} accessibilityLabel={item.title} /> : <Package size={68} color={C.primary} strokeWidth={1.4} />}
          {discount > 0 ? <View style={styles.discountBadge}><Text style={styles.discountText}>{discount}% OFF</Text></View> : null}
        </View>
        {images.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbnails}>
            {images.map((image, index) => (
              <TouchableOpacity key={image} style={[styles.thumbnail, imageIndex === index && styles.thumbnailSelected]} onPress={() => setImageIndex(index)} activeOpacity={0.8}>
                <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel={`${item.title}, image ${index + 1}`} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : null}
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity style={styles.circle} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft size={20} color={C.ink} strokeWidth={2.2} />
          </TouchableOpacity>
          <View style={styles.actions}>
            <TouchableOpacity style={styles.circle} onPress={() => { void Share.share({ message: `Check out ${item.title} on Manav Sewa Ecart` }); }} activeOpacity={0.7}>
              <Share2 size={18} color={C.ink} strokeWidth={2.1} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.circle} onPress={() => { void toggleWishlist(item.id, selectedVariant?.id); }} activeOpacity={0.7}>
              <Heart size={18} color={wished ? C.danger : C.ink} fill={wished ? C.danger : 'transparent'} strokeWidth={2.1} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.brand}>{item.shopkeeper.shopname}</Text>
          <Text style={styles.name}>{item.title}</Text>
          {selectedVariant?.averageRating ? <View style={styles.rating}><RatingChip rating={selectedVariant.averageRating} reviews={selectedVariant.totalReviews} /></View> : null}
          <Text style={styles.shortDescription}>{item.shortDescription}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{selectedVariant ? `₹${price.toLocaleString('en-IN')}` : 'Price unavailable'}</Text>
            {selectedVariant && mrp > price ? <Text style={styles.mrp}>₹{mrp.toLocaleString('en-IN')}</Text> : null}
            {discount > 0 ? <View style={styles.offChip}><Text style={styles.offText}>{discount}% OFF</Text></View> : null}
          </View>

          {variants.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Choose a variant</Text>
              <View style={styles.variantList}>
                {variants.map(variant => <VariantOption key={variant.id} variant={variant} selected={selectedVariant?.id === variant.id} onSelect={() => { setVariantId(variant.id); setActionError(''); }} />)}
              </View>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Product details</Text>
            <Text style={styles.description}>{item.description || item.shortDescription}</Text>
            {item.warranty ? <InfoRow label="Warranty" value={item.warranty} /> : null}
            <InfoRow label="Availability" value={item.availability.replaceAll('-', ' ')} />
            <InfoRow label="Sold by" value={item.shopkeeper.shopname} />
            {item.category?.title ? <InfoRow label="Category" value={item.category.title} /> : null}
          </View>

          {item.howToUse ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>How to use</Text>
              <Text style={styles.description}>{item.howToUse}</Text>
            </View>
          ) : null}
          {item.tags.length > 0 ? (
            <View style={styles.tags}>
              {item.tags.map(tag => <View key={tag} style={styles.tag}><Text style={styles.tagText}>{tag}</Text></View>)}
            </View>
          ) : null}
          {actionError ? <Text style={styles.error}>{actionError}</Text> : null}
        </View>
      </ScrollView>

      <View style={[styles.sticky, { paddingBottom: insets.bottom + 10 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.stickyPrice}>{selectedVariant ? `₹${price.toLocaleString('en-IN')}` : 'Unavailable'}</Text>
          {selectedVariant ? <Text style={styles.stickySub}>{selectedVariant.name} · {selectedVariant.stockQty} in stock</Text> : null}
        </View>
        <TouchableOpacity style={[styles.addButton, (!selectedVariant || selectedVariant.stockQty <= 0 || adding) && styles.disabled]} onPress={addToCart} disabled={!selectedVariant || selectedVariant.stockQty <= 0 || adding} activeOpacity={0.85}>
          {adding ? <ActivityIndicator color="#fff" size="small" /> : <><ShoppingCart size={17} color="#fff" strokeWidth={2.1} /><Text style={styles.addText}>{token ? 'Add to Cart' : 'Sign in to add'}</Text></>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

function VariantOption({ variant, selected, onSelect }: { variant: InventoryVariant; selected: boolean; onSelect: () => void }) {
  const price = Number(variant.sellingPrice) || 0;
  return (
    <TouchableOpacity style={[styles.variantOption, selected && styles.variantSelected, variant.stockQty <= 0 && styles.variantDisabled]} onPress={onSelect} disabled={variant.stockQty <= 0} activeOpacity={0.8}>
      <View style={[styles.radio, selected && styles.radioSelected]}>{selected ? <Check size={11} color="#fff" strokeWidth={3} /> : null}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.variantName}>{variant.name}</Text>
        <Text style={styles.variantMeta}>{variant.weight ? `${variant.weight} g · ` : ''}{variant.stockQty > 0 ? `${variant.stockQty} available` : 'Out of stock'}</Text>
      </View>
      <Text style={styles.variantPrice}>₹{price.toLocaleString('en-IN')}</Text>
    </TouchableOpacity>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return <View style={styles.infoRow}><Text style={styles.infoLabel}>{label}</Text><Text style={styles.infoValue}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  state: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 10 },
  stateText: { color: C.sub, fontSize: 13, fontWeight: '600' },
  hero: { height: 310, marginTop: 0, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  discountBadge: { position: 'absolute', left: 18, bottom: 16, backgroundColor: C.accent, borderRadius: 6, paddingHorizontal: 9, paddingVertical: 5 },
  discountText: { color: '#fff', fontSize: 11, fontWeight: '900' },
  thumbnails: { gap: 8, paddingHorizontal: 16, paddingTop: 10 },
  thumbnail: { width: 56, height: 56, borderRadius: 6, overflow: 'hidden', borderWidth: 1, borderColor: C.line, backgroundColor: '#fff' },
  thumbnailSelected: { borderColor: C.primary, borderWidth: 2 },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 },
  actions: { flexDirection: 'row', gap: 9 },
  circle: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  body: { padding: 16 },
  brand: { fontSize: 10.5, fontWeight: '800', color: C.faint, textTransform: 'uppercase' },
  name: { fontSize: 21, fontWeight: '900', color: C.ink, marginTop: 4, lineHeight: 27 },
  rating: { marginTop: 8 },
  shortDescription: { fontSize: 13, color: C.sub, lineHeight: 19, marginTop: 8 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 14 },
  price: { fontSize: 25, fontWeight: '900', color: C.ink },
  mrp: { fontSize: 14, color: C.faint, textDecorationLine: 'line-through', fontWeight: '600' },
  offChip: { backgroundColor: C.primarySoft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  offText: { color: C.primary, fontSize: 10.5, fontWeight: '900' },
  section: { backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: C.line, padding: 14, marginTop: 16 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: C.ink, marginBottom: 9 },
  variantList: { gap: 8 },
  variantOption: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 11, borderRadius: 6, borderWidth: 1, borderColor: C.line },
  variantSelected: { borderColor: C.primary, backgroundColor: C.primarySoft },
  variantDisabled: { opacity: 0.5 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: C.faint, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: C.primary, backgroundColor: C.primary },
  variantName: { fontSize: 12.5, fontWeight: '800', color: C.ink },
  variantMeta: { fontSize: 10.5, color: C.sub, marginTop: 2 },
  variantPrice: { fontSize: 14, fontWeight: '900', color: C.ink },
  description: { fontSize: 13, color: C.sub, lineHeight: 20 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingTop: 9, marginTop: 9, borderTopWidth: 1, borderTopColor: C.line },
  infoLabel: { fontSize: 12, color: C.sub },
  infoValue: { flex: 1, fontSize: 12, color: C.ink, fontWeight: '700', textAlign: 'right', textTransform: 'capitalize' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 14 },
  tag: { borderRadius: 4, paddingHorizontal: 9, paddingVertical: 6, backgroundColor: C.primarySoft },
  tagText: { color: C.primary, fontSize: 11, fontWeight: '700' },
  error: { color: C.danger, fontSize: 12, fontWeight: '600', marginTop: 12 },
  sticky: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fff', paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
  stickyPrice: { fontSize: 19, fontWeight: '900', color: C.ink },
  stickySub: { fontSize: 10.5, color: C.sub, marginTop: 2 },
  addButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, minHeight: 48, minWidth: 150, paddingHorizontal: 18, borderRadius: 8, backgroundColor: C.primary },
  disabled: { opacity: 0.5 },
  addText: { color: '#fff', fontSize: 13.5, fontWeight: '800' },
});