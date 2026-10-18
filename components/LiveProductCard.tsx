import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, Package, Star } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import { addServerCartItem, deleteServerCartItem, getServerCart, updateServerCartItem } from '@/services/commerce';
import type { LiveProduct } from '@/services/catalog-view';
import { Stepper } from '@/components/ui';

/**
 * Live product card backed by the inventory API — used on home, category,
 * search and wishlist screens.
 */
export default function LiveProductCard({ product, width }: { product: LiveProduct; width?: number }) {
  const { token, user, wishlist, toggleWishlist, viewProduct } = useStore();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const variant = product.defaultVariant;

  const cartQuery = useQuery({
    queryKey: ['inventory', 'cart', user?.id],
    queryFn: () => getServerCart(token!),
    enabled: !!token,
    staleTime: 30 * 1000,
  });
  const cartLine = cartQuery.data?.items?.find(item => item.variantId === variant?.id || item.itemId === product.id);
  const quantity = cartLine?.quantity ?? 0;
  const wished = wishlist.includes(product.id);

  const open = () => {
    viewProduct(product.id);
    router.push(`/product/${product.id}` as never);
  };

  const invalidateCart = () => queryClient.invalidateQueries({ queryKey: ['inventory', 'cart', user?.id] });

  const changeQuantity = async (next: number) => {
    if (!variant) return;
    if (!token) {
      router.push('/login' as never);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setBusy(true);
    try {
      if (next <= 0) {
        if (quantity > 0) await deleteServerCartItem(token, variant.id);
      } else if (quantity === 0) {
        await addServerCartItem(token, product.id, variant.id, next);
      } else {
        await updateServerCartItem(token, variant.id, next);
      }
      await invalidateCart();
    } catch {
      // Errors surface on the cart screen; keep the card interactive.
    } finally {
      setBusy(false);
    }
  };

  const onAdd = () => {
    if (!token) {
      router.push('/login' as never);
      return;
    }
    if (!variant) {
      open();
      return;
    }
    if (variant.stockQty <= 0) return;
    void changeQuantity(quantity + 1);
  };

  const outOfStock = !variant || variant.stockQty <= 0;

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={open} style={[styles.card, width != null && { width }]}>
      <View style={styles.imageWrap}>
        {product.image ? (
          <Image source={product.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={160} accessibilityLabel={product.title} />
        ) : (
          <Package size={34} color={C.faint} strokeWidth={1.6} />
        )}
        {product.discount > 0 ? (
          <View style={styles.discountBadge}><Text style={styles.discountText}>{product.discount}% OFF</Text></View>
        ) : null}
        {outOfStock ? (
          <View style={styles.soldOut}><Text style={styles.soldOutText}>Out of stock</Text></View>
        ) : null}
        <TouchableOpacity
          style={styles.heart}
          onPress={() => { void toggleWishlist(product.id, variant?.id); }}
          hitSlop={8}
          activeOpacity={0.7}
          accessibilityLabel={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={16} color={wished ? C.danger : C.ink} fill={wished ? C.danger : 'transparent'} strokeWidth={2.1} />
        </TouchableOpacity>
      </View>

      <Text style={styles.brand} numberOfLines={1}>{product.brand.toUpperCase()}</Text>
      <Text style={styles.name} numberOfLines={2}>{product.title}</Text>
      <Text style={styles.size} numberOfLines={1}>{product.size || product.unit || 'Pack'}</Text>

      {product.rating > 0 ? (
        <View style={styles.ratingChip}>
          <Star size={9} color="#B45309" fill="#F5B301" strokeWidth={0} />
          <Text style={styles.ratingText}>{product.rating.toFixed(1)}</Text>
          {product.reviews > 0 ? <Text style={styles.ratingCount}>({product.reviews})</Text> : null}
        </View>
      ) : null}

      <View style={styles.bottomRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.price}>₹{product.price.toLocaleString('en-IN')}</Text>
          {product.mrp > product.price ? <Text style={styles.mrp}>₹{product.mrp.toLocaleString('en-IN')}</Text> : null}
        </View>
        {busy ? (
          <ActivityIndicator size="small" color={C.primary} />
        ) : cartLine ? (
          <Stepper
            small
            qty={quantity}
            onInc={() => { void changeQuantity(quantity + 1); }}
            onDec={() => { void changeQuantity(quantity - 1); }}
          />
        ) : (
          <TouchableOpacity style={[styles.addBtn, outOfStock && styles.addBtnDisabled]} onPress={onAdd} activeOpacity={0.75} disabled={outOfStock}>
            <Text style={[styles.addText, outOfStock && { color: C.faint }]}>{outOfStock ? 'SOLD' : 'ADD'}</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.surface, borderRadius: 16, padding: 10,
    borderWidth: 1, borderColor: C.line,
    shadowColor: '#1A1D1A', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2,
  },
  imageWrap: {
    width: '100%', aspectRatio: 1, borderRadius: 14, backgroundColor: C.bg,
    overflow: 'hidden', alignItems: 'center', justifyContent: 'center',
  },
  heart: { position: 'absolute', top: 7, right: 7, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  discountBadge: {
    position: 'absolute', top: 6, left: 6, backgroundColor: C.primary,
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 7,
  },
  discountText: { color: '#fff', fontSize: 9.5, fontWeight: '900', letterSpacing: 0.2 },
  soldOut: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.72)', alignItems: 'center', justifyContent: 'center',
  },
  soldOutText: { fontSize: 11, fontWeight: '800', color: C.danger, letterSpacing: 0.3 },
  brand: { fontSize: 9.5, fontWeight: '800', color: C.faint, letterSpacing: 0.7, marginTop: 9 },
  name: { fontSize: 13, fontWeight: '700', color: C.ink, lineHeight: 17.5, marginTop: 3, minHeight: 35 },
  size: { fontSize: 11, color: C.sub, marginTop: 2 },
  ratingChip: {
    flexDirection: 'row', alignItems: 'center', gap: 3, alignSelf: 'flex-start',
    backgroundColor: '#F5F1E8', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, marginTop: 5,
  },
  ratingText: { fontSize: 10, fontWeight: '800', color: '#7C5E10' },
  ratingCount: { fontSize: 9, color: C.faint, fontWeight: '600' },
  bottomRow: { flexDirection: 'row', alignItems: 'center', marginTop: 7 },
  price: { fontSize: 15, fontWeight: '800', color: C.ink },
  mrp: { fontSize: 11, color: C.faint, textDecorationLine: 'line-through', fontWeight: '600', marginTop: 1 },
  addBtn: {
    backgroundColor: '#fff', borderWidth: 1.4, borderColor: C.primary,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6.5,
  },
  addBtnDisabled: { borderColor: C.line },
  addText: { color: C.primary, fontWeight: '800', fontSize: 12, letterSpacing: 0.6 },
});
