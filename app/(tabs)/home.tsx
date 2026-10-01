import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  MapPin, ChevronDown, Search, ShoppingCart, Heart, ShieldCheck, Zap,
  BadgePercent, RotateCcw, ArrowRight, Clock,
} from 'lucide-react-native';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import { BANNERS, CATEGORIES, BESTSELLERS, DEALS, RECOMMENDED, BRANDS, byId } from '@/data/catalog';
import ProductCard from '@/components/ProductCard';
import { SectionHeader, Skeleton } from '@/components/ui';
import type { Product } from '@/types';

const { width } = Dimensions.get('window');
const BANNER_W = width - 32;

const TRUST = [
  { icon: ShieldCheck, title: '100% Genuine', sub: 'Sourced from verified brands', tint: C.primary, soft: C.primarySoft },
  { icon: Zap, title: '10-min Express', sub: 'On 2,000+ daily essentials', tint: C.blue, soft: C.blueSoft },
  { icon: BadgePercent, title: 'Best Prices', sub: 'Savings guaranteed on every order', tint: C.accent, soft: C.accentSoft },
  { icon: RotateCcw, title: 'Easy Returns', sub: 'No-questions returns within 24 hrs', tint: '#7C3AED', soft: '#F1EAFD' },
];

export default function HomeScreen() {
  const { location, totals, orders, recentlyViewed, wishlist } = useStore();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [slide, setSlide] = useState(0);
  const carRef = useRef<ScrollView>(null);

  // Simulate catalogue fetch so skeleton loaders are visible
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 950);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (loading) return;
    const i = setInterval(() => {
      setSlide(s => {
        const next = (s + 1) % BANNERS.length;
        carRef.current?.scrollTo({ x: next * BANNER_W, animated: true });
        return next;
      });
    }, 4000);
    return () => clearInterval(i);
  }, [loading]);

  // Buy Again = unique products from past orders
  const buyAgain = useMemo<Product[]>(() => {
    const ids: string[] = [];
    for (const o of orders) for (const it of o.items) if (!ids.includes(it.productId)) ids.push(it.productId);
    return ids.map(byId).filter((p): p is Product => Boolean(p)).slice(0, 10);
  }, [orders]);

  const recent = useMemo(
    () => recentlyViewed.map(byId).filter((p): p is Product => Boolean(p)),
    [recentlyViewed],
  );

  if (loading) return <HomeSkeleton insets={insets} />;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />

      {/* Header: location + wishlist + cart */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity style={styles.locPill} onPress={() => router.push('/addresses' as never)} activeOpacity={0.7}>
          <View style={styles.locIcon}><MapPin size={14} color="#fff" strokeWidth={2.4} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.locLabel}>DELIVER TO</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <Text style={styles.locText} numberOfLines={1}>{location}</Text>
              <ChevronDown size={13} color={C.ink} strokeWidth={2.6} />
            </View>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/wishlist' as never)} activeOpacity={0.7}>
          <Heart size={20} color={wishlist.length ? C.danger : C.ink} fill={wishlist.length ? C.danger : 'transparent'} strokeWidth={2} />
          {wishlist.length > 0 && <Badge n={wishlist.length} tint={C.danger} />}
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/cart' as never)} activeOpacity={0.7}>
          <ShoppingCart size={20} color={C.ink} strokeWidth={2.1} />
          {totals.itemCount > 0 && <Badge n={totals.itemCount} tint={C.primary} />}
        </TouchableOpacity>
      </View>

      {/* Search bar */}
      <TouchableOpacity style={styles.search} onPress={() => router.push('/search' as never)} activeOpacity={0.8}>
        <Search size={18} color={C.sub} strokeWidth={2.2} />
        <Text style={styles.searchText}>Search for "atta", "milk", "chai"…</Text>
        <View style={searchExpress}>
          <Zap size={9} color="#fff" fill="#fff" strokeWidth={0} />
          <Text style={styles.expressText}>Express</Text>
        </View>
      </TouchableOpacity>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner carousel */}
        <ScrollView
          ref={carRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={e => setSlide(Math.round(e.nativeEvent.contentOffset.x / BANNER_W))}
          style={{ marginTop: 14 }}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          decelerationRate="fast"
          snapToInterval={BANNER_W}
        >
          {BANNERS.map(b => (
            <View key={b.id} style={[styles.banner, { width: BANNER_W, backgroundColor: b.bg }]}>
              <View style={{ flex: 1 }}>
                <View style={[styles.bannerChip, { backgroundColor: b.chipBg }]}>
                  <Clock size={10} color={b.fg} strokeWidth={2.4} />
                  <Text style={[styles.bannerChipText, { color: b.fg }]}>Limited time</Text>
                </View>
                <Text style={[styles.bannerTitle, { color: b.fg }]}>{b.title}</Text>
                <Text style={[styles.bannerSub, { color: b.fg }]}>{b.sub}</Text>
                <TouchableOpacity style={styles.bannerCta} activeOpacity={0.8} onPress={() => router.push('/offers' as never)}>
                  <Text style={styles.bannerCtaText}>Grab the deal</Text>
                  <ArrowRight size={12} color={C.ink} strokeWidth={2.6} />
                </TouchableOpacity>
              </View>
              <Text style={{ fontSize: 56 }}>{b.emoji}</Text>
            </View>
          ))}
        </ScrollView>
        <View style={styles.dots}>
          {BANNERS.map((b, i) => <View key={b.id} style={[styles.dot, i === slide && styles.dotActive]} />)}
        </View>

        {/* Quick category shortcuts */}
        <View style={{ paddingHorizontal: 16, marginTop: 10 }}>
          <SectionHeader title="What do you need?" sub="Shop by category" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingRight: 16 }}>
            {CATEGORIES.slice(0, 8).map(cat => (
              <TouchableOpacity key={cat.id} style={styles.catItem} activeOpacity={0.7} onPress={() => router.push(`/category/${cat.id}` as never)}>
                <View style={[styles.catCircle, { backgroundColor: cat.soft }]}>
                  <cat.icon size={22} color={cat.tint} strokeWidth={1.8} />
                </View>
                <Text style={styles.catName} numberOfLines={2}>{cat.name.split(' & ')[0]}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Recommended for You */}
        <View style={{ paddingHorizontal: 16, marginTop: 24 }}>
          <SectionHeader title="Recommended for You" sub="Picked from what you love" actionLabel="See all" onAction={() => router.push('/category/grocery' as never)} />
          <HRow products={RECOMMENDED.slice(0, 10)} />
        </View>

        {/* Best Sellers */}
        <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
          <SectionHeader title="Best Sellers" sub="Most loved by your neighbourhood" />
          <HRow products={BESTSELLERS.slice(0, 10)} />
        </View>

        {/* Deals & Offers */}
        <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
          <SectionHeader title="Deals & Offers" sub="Lowest prices of the season" actionLabel="All offers" onAction={() => router.push('/offers' as never)} />
          <HRow products={DEALS.slice(0, 10)} accent />
        </View>

        {/* Buy Again */}
        {buyAgain.length > 0 && (
          <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
            <SectionHeader title="Buy Again" sub="Your regulars, one tap away" />
            <HRow products={buyAgain} />
          </View>
        )}

        {/* Recently Viewed */}
        {recent.length > 0 && (
          <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
            <SectionHeader title="Recently Viewed" />
            <HRow products={recent} />
          </View>
        )}

        {/* Popular brands */}
        <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
          <SectionHeader title="Popular Brands" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 16 }}>
            {BRANDS.map(b => (
              <View key={b} style={styles.brandChip}>
                <View style={styles.brandAvatar}><Text style={styles.brandLetter}>{b[0]}</Text></View>
                <Text style={styles.brandName}>{b}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Trust / benefits */}
        <View style={{ paddingHorizontal: 16, marginTop: 28 }}>
          <View style={styles.trustCard}>
            {TRUST.map((t, i) => (
              <View key={t.title} style={[styles.trustItem, i % 2 === 0 && { borderRightWidth: 1, borderRightColor: C.line }, i < 2 && { borderBottomWidth: 1, borderBottomColor: C.line }]}>
                <View style={[styles.trustIcon, { backgroundColor: t.soft }]}><t.icon size={17} color={t.tint} strokeWidth={2} /></View>
                <Text style={styles.trustTitle}>{t.title}</Text>
                <Text style={styles.trustSub}>{t.sub}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const searchExpress = { backgroundColor: C.blue, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 };

function HRow({ products, accent }: { products: Product[]; accent?: boolean }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 16 }}>
      {products.map(p => (
        <ProductCard key={p.id} product={p} width={accent ? 152 : 150} />
      ))}
    </ScrollView>
  );
}

function Badge({ n, tint }: { n: number; tint: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: tint }]}>
      <Text style={styles.badgeText}>{n > 99 ? '99+' : n}</Text>
    </View>
  );
}

function HomeSkeleton({ insets }: { insets: { top: number } }) {
  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Skeleton w={190} h={44} r={16} />
        <Skeleton w={42} h={42} r={14} />
        <Skeleton w={42} h={42} r={14} />
      </View>
      <View style={{ paddingHorizontal: 16, marginTop: 12 }}>
        <Skeleton w="100%" h={48} r={16} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 18 }} showsVerticalScrollIndicator={false}>
        <Skeleton w="100%" h={150} r={20} />
        <View style={{ flexDirection: 'row', gap: 16 }}>
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} w={60} h={78} r={16} />)}
        </View>
        <Skeleton w="45%" h={18} r={6} />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} w={150} h={252} r={16} />)}
        </View>
        <Skeleton w="45%" h={18} r={6} />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} w={150} h={252} r={16} />)}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 16, paddingBottom: 4,
  },
  locPill: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9,
    backgroundColor: '#fff', borderRadius: 15, padding: 8, paddingRight: 10,
    borderWidth: 1, borderColor: C.line, shadowColor: '#1A1D1A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },
  locIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  locLabel: { fontSize: 8.5, fontWeight: '800', color: C.faint, letterSpacing: 1 },
  locText: { fontSize: 12.5, fontWeight: '800', color: C.ink, flexShrink: 1 },
  iconBtn: {
    width: 42, height: 42, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: C.line,
  },
  badge: {
    position: 'absolute', top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderWidth: 2, borderColor: C.bg,
  },
  badgeText: { color: '#fff', fontSize: 9.5, fontWeight: '900' },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginTop: 10,
    backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 14, height: 48,
    borderWidth: 1, borderColor: C.line,
    shadowColor: '#1A1D1A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },
  searchText: { flex: 1, fontSize: 13.5, color: C.faint, fontWeight: '600' },
  expressText: { color: '#fff', fontSize: 9.5, fontWeight: '800', letterSpacing: 0.3 },
  banner: {
    borderRadius: 20, padding: 18, flexDirection: 'row', alignItems: 'center', marginRight: 12,
  },
  bannerChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, alignSelf: 'flex-start' },
  bannerChipText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  bannerTitle: { fontSize: 21, fontWeight: '900', marginTop: 10, letterSpacing: -0.4 },
  bannerSub: { fontSize: 12, marginTop: 5, opacity: 0.85, lineHeight: 17 },
  bannerCta: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, marginTop: 14, alignSelf: 'flex-start' },
  bannerCtaText: { fontSize: 11.5, fontWeight: '800', color: C.ink },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#D9D5CA' },
  dotActive: { width: 18, backgroundColor: C.primary },
  catItem: { alignItems: 'center', width: 66 },
  catCircle: {
    width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)',
  },
  catName: { fontSize: 10.5, fontWeight: '700', color: C.ink, textAlign: 'center', marginTop: 7, lineHeight: 13 },
  brandChip: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff',
    borderRadius: 999, paddingLeft: 6, paddingRight: 14, paddingVertical: 6, borderWidth: 1, borderColor: C.line,
  },
  brandAvatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  brandLetter: { fontSize: 13, fontWeight: '900', color: C.primary },
  brandName: { fontSize: 13, fontWeight: '700', color: C.ink },
  trustCard: {
    backgroundColor: '#fff', borderRadius: 20, flexDirection: 'row', flexWrap: 'wrap',
    borderWidth: 1, borderColor: C.line, overflow: 'hidden',
  },
  trustItem: { width: '50%', padding: 16, alignItems: 'flex-start' },
  trustIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  trustTitle: { fontSize: 13.5, fontWeight: '800', color: C.ink },
  trustSub: { fontSize: 11, color: C.sub, marginTop: 2, lineHeight: 15 },
});
