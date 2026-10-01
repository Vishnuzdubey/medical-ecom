import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Heart } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import C from '@/constants/colors';
import type { Product } from '@/types';
import { useStore } from '@/store/StoreContext';
import IconTile from './IconTile';
import { RatingChip, Stepper } from './ui';
import { router } from 'expo-router';

/**
 * Product card used across home carousels, category grids, search results.
 * Shows image-tile, brand, name, size, rating, price/MRP/discount, wishlist + add/stepper.
 */
export default function ProductCard({ product, width, style }: { product: Product; width?: number; style?: object }) {
  const { cart, setQty, addToCart, wishlist, toggleWishlist, viewProduct } = useStore();
  const discount = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;
  const inCart = cart.find(i => i.productId === product.id);
  const wished = wishlist.includes(product.id);

  const open = () => {
    viewProduct(product.id);
    router.push(`/product/${product.id}` as never);
  };

  const onAdd = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    addToCart(product.id);
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={open}
      style={[styles.card, width != null && { width }, style]}
    >
      <View>
        <IconTile
          icon={product.icon} tint={product.tint} soft={product.soft}
          size={132} radius={14} badge={discount > 0 ? `${discount}% OFF` : undefined} quick={product.quick}
        />
        <TouchableOpacity
          style={styles.heart}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); toggleWishlist(product.id); }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          activeOpacity={0.6}
        >
          <Heart size={16} color={wished ? C.danger : '#8A8F88'} fill={wished ? C.danger : 'transparent'} strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <Text style={styles.brand}>{product.brand.toUpperCase()}</Text>
      <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
      <Text style={styles.size}>{product.size}</Text>
      <View style={{ marginTop: 5 }}>
        <RatingChip rating={product.rating} reviews={product.reviews} />
      </View>

      <View style={styles.bottomRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.price}>₹{product.price.toLocaleString('en-IN')}</Text>
          {discount > 0 ? <Text style={styles.mrp}>₹{product.mrp.toLocaleString('en-IN')}</Text> : null}
        </View>
        {inCart ? (
          <Stepper small qty={inCart.qty} onInc={() => setQty(product.id, inCart.qty + 1)} onDec={() => setQty(product.id, inCart.qty - 1)} />
        ) : (
          <TouchableOpacity style={styles.addBtn} onPress={onAdd} activeOpacity={0.75}>
            <Text style={styles.addText}>ADD</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: C.line,
    shadowColor: '#1A1D1A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  heart: {
    position: 'absolute', top: 6, right: 6,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3, elevation: 2,
  },
  brand: { fontSize: 9.5, fontWeight: '800', color: C.faint, letterSpacing: 0.7, marginTop: 9 },
  name: { fontSize: 13.5, fontWeight: '700', color: C.ink, lineHeight: 18, marginTop: 3, minHeight: 36 },
  size: { fontSize: 11, color: C.sub, marginTop: 2 },
  bottomRow: { flexDirection: 'row', alignItems: 'center', marginTop: 7 },
  price: { fontSize: 15, fontWeight: '800', color: C.ink },
  mrp: { fontSize: 11, color: C.faint, textDecorationLine: 'line-through', fontWeight: '600', marginTop: 1 },
  addBtn: {
    backgroundColor: '#fff', borderWidth: 1.4, borderColor: C.primary,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6.5,
  },
  addText: { color: C.primary, fontWeight: '800', fontSize: 12, letterSpacing: 0.6 },
});
