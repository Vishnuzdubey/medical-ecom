import React, { useState } from 'react';
import { Alert, View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Package, Star } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import { addServerCartItem, deleteServerCartItem, getServerCart, getServerCartItemCount, updateServerCartItem } from '@/services/commerce';
import type { ServerCart, ServerCartItem } from '@/services/commerce';
import type { LiveProduct } from '@/services/catalog-view';
import { Stepper } from '@/components/ui';

/**
 * Live product card backed by the inventory API — used on home, category,
 * and search screens.
 */
export default function LiveProductCard({ product, width }: { product: LiveProduct; width?: number }) {
  const { token, user, viewProduct } = useStore();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const variant = product.defaultVariant;
  const cartQueryKey = ['inventory', 'cart', user?.id] as const;

  const cartQuery = useQuery({
    queryKey: cartQueryKey,
    queryFn: () => getServerCart(token!),
    enabled: !!token,
    staleTime: 0,
  });
  const matchesProduct = (item: ServerCartItem) => {
    const itemVariantId = item.variantId ?? item.variant?.id;
    if (variant && itemVariantId) return itemVariantId === variant.id;
    return item.itemId === product.id || item.productId === product.id
      || item.item?.id === product.id || item.product?.id === product.id;
  };
  const cartLine = cartQuery.data?.items?.find(matchesProduct);
  const quantity = Number(cartLine?.quantity ?? 0) || 0;
  const outOfStock = !variant || variant.stockQty <= 0;

  const open = () => {
    viewProduct(product.id);
    router.push(`/product/${product.id}` as never);
  };

  const changeQuantity = async (next: number) => {
    if (!variant) return;
    if (!token) {
      router.push('/login' as never);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    await queryClient.cancelQueries({ queryKey: cartQueryKey });
    const previousCart = queryClient.getQueryData<ServerCart>(cartQueryKey);
    if (previousCart) {
      const lineIndex = previousCart.items.findIndex(matchesProduct);
      const nextItems = next <= 0
        ? previousCart.items.filter(item => !matchesProduct(item))
        : lineIndex >= 0
          ? previousCart.items.map((item, index) => index === lineIndex ? { ...item, quantity: next } : item)
          : [...previousCart.items, {
            itemId: product.id,
            variantId: variant.id,
            quantity: next,
            item: { id: product.id, title: product.title },
            variant: { id: variant.id, name: variant.name },
          } satisfies ServerCartItem];
      queryClient.setQueryData<ServerCart>(cartQueryKey, {
        ...previousCart,
        items: nextItems,
        itemCount: getServerCartItemCount({ items: nextItems }),
      });
    }
    setBusy(true);
    try {
      if (next <= 0) {
        if (quantity > 0) await deleteServerCartItem(token, variant.id);
      } else if (quantity === 0) {
        await addServerCartItem(token, product.id, variant.id, next);
      } else {
        await updateServerCartItem(token, variant.id, next);
      }
    } catch (error) {
      if (previousCart) queryClient.setQueryData(cartQueryKey, previousCart);
      Alert.alert('Cart update failed', error instanceof Error ? error.message : 'Please try again.');
      return;
    } finally {
      setBusy(false);
    }
    await queryClient.invalidateQueries({ queryKey: cartQueryKey });
  };

  const onAdd = () => { void changeQuantity(quantity + 1); };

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
        {cartQuery.isLoading || (busy && !cartLine) ? (
          <ActivityIndicator size="small" color={C.primary} />
        ) : cartLine ? (
          <Stepper
            small
            qty={quantity}
            disableDec={busy}
            disableInc={busy}
            onInc={() => { void changeQuantity(quantity + 1); }}
            onDec={() => { void changeQuantity(quantity - 1); }}
          />
        ) : (
          <TouchableOpacity style={[styles.addBtn, outOfStock && styles.addBtnDisabled]} onPress={onAdd} activeOpacity={0.75} disabled={outOfStock || busy}>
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
  addBtn: { backgroundColor: '#fff', borderWidth: 1.4, borderColor: C.primary, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6.5 },
  addBtnDisabled: { borderColor: C.line },
  addText: { color: C.primary, fontWeight: '800', fontSize: 12, letterSpacing: 0.6 },
});
