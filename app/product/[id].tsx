import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import {
  ArrowLeft, Heart, Zap, Truck, BadgePercent, Ticket, ShieldCheck,
  RotateCcw, ChevronRight, Share2,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import C from '@/constants/colors';
import { byId, COUPONS, PRODUCTS_BY_CAT } from '@/data/catalog';
import { useStore } from '@/store/StoreContext';
import IconTile from '@/components/IconTile';
import ProductCard from '@/components/ProductCard';
import { RatingChip, EmptyState, Stepper } from '@/components/ui';

export default function ProductDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const product = byId(id ?? '');
  const { cart, addToCart, setQty, wishlist, toggleWishlist, viewProduct } = useStore();

  useEffect(() => {
    if (product) viewProduct(product.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  if (!product) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: 100 }}>
        <Stack.Screen options={{ headerShown: false }} />
        <EmptyState title="Product not found" sub="It may have been removed from the catalogue." actionLabel="Go Back" onAction={() => router.back()} />
      </View>
    );
  }

  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const inCart = cart.find(i => i.productId === product.id);
  const wished = wishlist.includes(product.id);
  const similar = PRODUCTS_BY_CAT(product.category).filter(p => p.id !== product.id).slice(0, 8);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        {/* Large tile + actions */}
        <View style={styles.hero}>
          <IconTile icon={product.icon} tint={product.tint} soft={product.soft} size={290} radius={30} badge={discount > 0 ? `${discount}% OFF` : undefined} />
        </View>
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity style={styles.circle} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft size={20} color={C.ink} strokeWidth={2.2} />
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', gap: 9 }}>
            <TouchableOpacity style={styles.circle} onPress={() => Share.share({ message: `Check out ${product.name} on GharKart — ₹${product.price} only!` })} activeOpacity={0.7}>
              <Share2 size={18} color={C.ink} strokeWidth={2.1} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.circle} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); toggleWishlist(product.id); }} activeOpacity={0.7}>
              <Heart size={18} color={wished ? C.danger : C.ink} fill={wished ? C.danger : 'transparent'} strokeWidth={2.1} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.brand}>{product.brand.toUpperCase()}</Text>
          <Text style={styles.name}>{product.name}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.size}>{product.size}</Text>
            <RatingChip rating={product.rating} reviews={product.reviews} />
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{product.price.toLocaleString('en-IN')}</Text>
            {discount > 0 && (
              <>
                <Text style={styles.mrp}>₹{product.mrp.toLocaleString('en-IN')}</Text>
                <View style={styles.offChip}><Text style={styles.offText}>{discount}% OFF</Text></View>
              </>
            )}
          </View>
          <Text style={styles.taxNote}>Inclusive of all taxes · You save ₹{(product.mrp - product.price).toLocaleString('en-IN')}</Text>

          {/* Delivery card */}
          <View style={styles.card}>
            <View style={styles.delRow}>
              {product.quick ? <Zap size={16} color={C.blue} fill={C.blueSoft} strokeWidth={2} /> : <Truck size={16} color={C.primary} strokeWidth={2.1} />}
              <View style={{ flex: 1 }}>
                <Text style={styles.delTitle}>{product.quick ? 'Express delivery in 10 minutes' : 'Standard delivery by today evening'}</Text>
                <Text style={styles.delSub}>Free above ₹199 · {product.quick ? 'Express' : 'Standard'} slot available now</Text>
              </View>
            </View>
          </View>

          {/* Offers */}
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <BadgePercent size={15} color={C.accent} strokeWidth={2.2} />
              <Text style={styles.cardHeadText}>Available offers</Text>
            </View>
            {COUPONS.slice(0, 3).map(cp => (
              <View key={cp.code} style={styles.offerRow}>
                <View style={styles.offerCode}><Text style={styles.offerCodeText}>{cp.code}</Text></View>
                <Text style={styles.offerDesc}>{cp.label} · {cp.desc}</Text>
              </View>
            ))}
            <TouchableOpacity style={styles.seeAllOffers} onPress={() => router.push('/coupons' as never)} activeOpacity={0.7}>
              <Text style={styles.seeAllOffersText}>View all coupons</Text>
              <ChevronRight size={13} color={C.primary} strokeWidth={2.4} />
            </TouchableOpacity>
          </View>

          {/* Trust strip */}
          <View style={styles.trustRow}>
            <View style={styles.trustItem}><ShieldCheck size={15} color={C.primary} strokeWidth={2} /><Text style={styles.trustText}>Genuine</Text></View>
            <View style={styles.trustItem}><RotateCcw size={15} color={C.primary} strokeWidth={2} /><Text style={styles.trustText}>Easy returns</Text></View>
            <View style={styles.trustItem}><Ticket size={15} color={C.primary} strokeWidth={2} /><Text style={styles.trustText}>Best price</Text></View>
          </View>

          {/* Description */}
          <View style={styles.card}>
            <Text style={styles.cardHeadText}>Product Details</Text>
            <Text style={styles.desc}>{product.desc}</Text>
            <View style={styles.specRow}>
              <Text style={styles.specKey}>Brand</Text><Text style={styles.specVal}>{product.brand}</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specKey}>Size / Quantity</Text><Text style={styles.specVal}>{product.size}</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specKey}>Shelf life</Text><Text style={styles.specVal}>Best before 6 months</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specKey}>Country of origin</Text><Text style={styles.specVal}>India</Text>
            </View>
          </View>

          {/* Similar */}
          {similar.length > 0 && (
            <View style={{ marginTop: 24 }}>
              <Text style={styles.simTitle}>Similar Products</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 16 }}>
                {similar.map(p => <ProductCard key={p.id} product={p} width={150} />)}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <View style={[styles.sticky, { paddingBottom: insets.bottom + 10 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.stickyPrice}>₹{product.price.toLocaleString('en-IN')}</Text>
          {discount > 0 && <Text style={styles.stickyMrp}>₹{product.mrp.toLocaleString('en-IN')} · {discount}% off</Text>}
        </View>
        {inCart ? (
          <Stepper qty={inCart.qty} onInc={() => setQty(product.id, inCart.qty + 1)} onDec={() => setQty(product.id, inCart.qty - 1)} />
        ) : (
          <TouchableOpacity
            style={styles.addCta}
            activeOpacity={0.85}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); addToCart(product.id); }}
          >
            <Text style={styles.addCtaText}>Add to Cart</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  hero: { alignItems: 'center', paddingTop: 70, paddingBottom: 8 },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 },
  circle: {
    width: 40, height: 40, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#1A1D1A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  body: { padding: 16 },
  brand: { fontSize: 10.5, fontWeight: '800', color: C.faint, letterSpacing: 1 },
  name: { fontSize: 21, fontWeight: '900', color: C.ink, letterSpacing: -0.4, marginTop: 4, lineHeight: 27 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  size: { fontSize: 13, color: C.sub, fontWeight: '700' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 14 },
  price: { fontSize: 26, fontWeight: '900', color: C.ink, letterSpacing: -0.5 },
  mrp: { fontSize: 15, color: C.faint, textDecorationLine: 'line-through', fontWeight: '600' },
  offChip: { backgroundColor: C.primarySoft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7 },
  offText: { color: C.primary, fontSize: 11.5, fontWeight: '900' },
  taxNote: { fontSize: 11.5, color: C.sub, marginTop: 5 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginTop: 16, borderWidth: 1, borderColor: C.line },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 },
  cardHeadText: { fontSize: 14, fontWeight: '800', color: C.ink },
  delRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  delTitle: { fontSize: 13.5, fontWeight: '800', color: C.ink },
  delSub: { fontSize: 11.5, color: C.sub, marginTop: 2 },
  offerRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 9 },
  offerCode: { backgroundColor: C.accentSoft, borderRadius: 7, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: 'rgba(244,98,14,0.2)', borderStyle: 'dashed' },
  offerCodeText: { fontSize: 10.5, fontWeight: '900', color: C.accent, letterSpacing: 0.5 },
  offerDesc: { flex: 1, fontSize: 11.5, color: C.sub, fontWeight: '600' },
  seeAllOffers: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 2 },
  seeAllOffersText: { fontSize: 12.5, fontWeight: '800', color: C.primary },
  trustRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  trustItem: {
    flex: 1, backgroundColor: '#fff', borderRadius: 13, borderWidth: 1, borderColor: C.line,
    alignItems: 'center', gap: 6, paddingVertical: 12,
  },
  trustText: { fontSize: 10.5, fontWeight: '800', color: C.ink },
  desc: { fontSize: 13, color: C.sub, lineHeight: 20, marginTop: 6 },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: C.line, marginTop: 6 },
  specKey: { fontSize: 12, color: C.sub, fontWeight: '600' },
  specVal: { fontSize: 12, color: C.ink, fontWeight: '800' },
  simTitle: { fontSize: 16, fontWeight: '800', color: C.ink, marginBottom: 12, letterSpacing: -0.2 },
  sticky: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#fff', paddingHorizontal: 16, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: C.line,
    shadowColor: '#1A1D1A', shadowOffset: { width: 0, height: -6 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 12,
  },
  stickyPrice: { fontSize: 19, fontWeight: '900', color: C.ink },
  stickyMrp: { fontSize: 11, color: C.faint, fontWeight: '600', marginTop: 1 },
  addCta: {
    backgroundColor: C.primary, borderRadius: 15, paddingVertical: 14, paddingHorizontal: 44,
    shadowColor: C.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 6,
  },
  addCtaText: { color: '#fff', fontSize: 14.5, fontWeight: '800' },
});
