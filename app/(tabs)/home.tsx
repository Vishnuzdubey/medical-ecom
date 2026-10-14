import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import {
  MapPin, ChevronDown, Search, ShoppingCart, Heart, ShieldCheck, Zap,
  BadgePercent, RotateCcw, ArrowRight, Clock, Package, Store,
} from 'lucide-react-native';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import { useLiveCatalog } from '@/hooks/useLiveCatalog';
import type { LiveCategory, LiveProduct } from '@/services/catalog-view';
import { uniqueShops } from '@/services/catalog-view';
import { getOrders } from '@/services/commerce';
import { useQuery } from '@tanstack/react-query';
import LiveProductCard from '@/components/LiveProductCard';
import { LogoMark } from '@/components/Logo';
import { EmptyState, SectionHeader, Skeleton } from '@/components/ui';

const { width } = Dimensions.get('window');
const BANNER_W = width - 32;

const TRUST = [
  { icon: ShieldCheck, title: '100% Genuine', sub: 'Sourced from verified shops', tint: C.primary, soft: C.primarySoft },
  { icon: Zap, title: 'Fast Delivery', sub: 'Straight from your neighbourhood store', tint: C.blue, soft: C.blueSoft },
  { icon: BadgePercent, title: 'Best Prices', sub: 'Savings on every single order', tint: C.accent, soft: C.accentSoft },
  { icon: RotateCcw, title: 'Easy Returns', sub: 'No-questions returns within 24 hrs', tint: '#7C3AED', soft: '#F1EAFD' },
];

export default function HomeScreen() {
  const { location, totals, token, user, wishlist, recentlyViewed } = useStore();
  const insets = useSafeAreaInsets();
  const [slide, setSlide] = useState(0);
  const carRef = useRef<ScrollView>(null);
  const { categories, products, isLoading, isError, errorMessage, refetch } = useLiveCatalog();

  const ordersQuery = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: () => getOrders(token!),
    enabled: !!token,
  });

  const banners = useMemo(() => categories.filter(category => !!category.bannerUrl).slice(0, 5), [categories]);

  useEffect(() => {
    if (banners.length < 2) return;
    const i = setInterval(() => {
      setSlide(current => {
        const next = (current + 1) % banners.length;
        carRef.current?.scrollTo({ x: next * BANNER_W, animated: true });
        return next;
      });
    }, 4000);
    return () => clearInterval(i);
  }, [banners.length]);

  // Buy Again = products the customer already ordered
  const buyAgain = useMemo<LiveProduct[]>(() => {
    const orderedIds = new Set<string>();
    for (const order of ordersQuery.data ?? []) {
      for (const entry of order.orderItems) {
        if (entry.item?.id) orderedIds.add(entry.item.id);
      }
    }
    return products.filter(product => orderedIds.has(product.id)).slice(0, 10);
  }, [ordersQuery.data, products]);

  // Recommended = best rated / best seller items from the live catalogue
  const recommended = useMemo(
    () => [...products].sort((a, b) => (b.rating * 1000 + b.reviews) - (a.rating * 1000 + a.reviews)).slice(0, 10),
    [products],
  );

  const bestSellers = useMemo(
    () => products.filter(product => product.isBestSeller || product.tags.includes('bestseller')).slice(0, 10),
    [products],
  );

  const deals = useMemo(
    () => products.filter(product => product.discount > 0).sort((a, b) => b.discount - a.discount).slice(0, 10),
    [products],
  );

  const recent = useMemo(
    () => recentlyViewed.map(id => products.find(product => product.id === id)).filter((p): p is LiveProduct => !!p),
    [recentlyViewed, products],
  );

  const shops = useMemo(() => uniqueShops(products), [products]);

  if (isLoading) return <HomeSkeleton insets={insets} />;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />

      {/* Header: location + wishlist + cart */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <LogoMark size={42} radius={14} />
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
        <Text style={styles.searchText}>Search products, brands and shops…</Text>
        <View style={searchExpress}>
          <Zap size={9} color="#fff" fill="#fff" strokeWidth={0} />
          <Text style={styles.expressText}>Live</Text>
        </View>
      </TouchableOpacity>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {isError ? (
          <View style={{ paddingTop: 40 }}>
            <EmptyState
              icon={<Package size={30} color={C.primary} strokeWidth={1.8} />}
              title="Catalogue didn’t load"
              sub={errorMessage}
              actionLabel="Try Again"
              onAction={refetch}
            />
          </View>
        ) : null}

        {/* Banner carousel — built from live category banners */}
        {banners.length > 0 ? (
          <>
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
              {banners.map(category => (
                <TouchableOpacity
                  key={category.id}
                  style={[styles.banner, { width: BANNER_W }]}
                  activeOpacity={0.9}
                  onPress={() => router.push(`/category/${category.id}` as never)}
                >
                  {category.bannerUrl ? (
                    <Image source={category.bannerUrl} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
                  ) : null}
                  <View style={styles.bannerScrim} />
                  <View style={{ flex: 1, justifyContent: 'flex-end' }}>
                    <View style={styles.bannerChip}>
                      <Clock size={10} color="#fff" strokeWidth={2.4} />
                      <Text style={styles.bannerChipText}>Shop now</Text>
                    </View>
                    <Text style={styles.bannerTitle} numberOfLines={2}>{category.title}</Text>
                    <Text style={styles.bannerSub} numberOfLines={2}>{category.description || 'Explore the latest arrivals'}</Text>
                    <View style={styles.bannerCta}>
                      <Text style={styles.bannerCtaText}>Explore</Text>
                      <ArrowRight size={12} color={C.ink} strokeWidth={2.6} />
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.dots}>
              {banners.map((category, i) => <View key={category.id} style={[styles.dot, i === slide && styles.dotActive]} />)}
            </View>
          </>
        ) : null}

        {/* Live categories */}
        {categories.length > 0 ? (
          <View style={{ paddingHorizontal: 16, marginTop: 10 }}>
            <SectionHeader
              title="What do you need?"
              sub={`${categories.length} categories · ${products.length} products live`}
              actionLabel="See all"
              onAction={() => router.push('/(tabs)/categories' as never)}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingRight: 16 }}>
              {categories.slice(0, 10).map(category => (
                <CategoryShortcut key={category.id} category={category} />
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* Recommended for You */}
        {recommended.length > 0 ? (
          <View style={{ paddingHorizontal: 16, marginTop: 24 }}>
            <SectionHeader title="Recommended for You" sub="Top rated from our shops" actionLabel="See all" onAction={() => router.push('/search' as never)} />
            <HRow products={recommended} />
          </View>
        ) : null}

        {/* Best Sellers */}
        {bestSellers.length > 0 ? (
          <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
            <SectionHeader title="Best Sellers" sub="Most loved by your neighbourhood" />
            <HRow products={bestSellers} />
          </View>
        ) : null}

        {/* Deals & Offers */}
        {deals.length > 0 ? (
          <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
            <SectionHeader title="Deals & Offers" sub="Biggest discounts live right now" />
            <HRow products={deals} />
          </View>
        ) : null}

        {/* Buy Again */}
        {buyAgain.length > 0 ? (
          <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
            <SectionHeader title="Buy Again" sub="Your regulars, one tap away" />
            <HRow products={buyAgain} />
          </View>
        ) : null}

        {/* Recently Viewed */}
        {recent.length > 0 ? (
          <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
            <SectionHeader title="Recently Viewed" />
            <HRow products={recent} />
          </View>
        ) : null}

        {/* Shops on Manav Sawa Ecart */}
        {shops.length > 0 ? (
          <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
            <SectionHeader title="Shops near you" sub="Verified sellers on Manav Sawa Ecart" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 16 }}>
              {shops.map(shop => (
                <View key={shop} style={styles.brandChip}>
                  <View style={styles.brandAvatar}><Store size={15} color={C.primary} strokeWidth={2.1} /></View>
                  <Text style={styles.brandName}>{shop}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        ) : null}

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

        {!isError && products.length === 0 ? (
          <View style={{ paddingTop: 20 }}>
            <EmptyState
              icon={<Package size={30} color={C.primary} strokeWidth={1.8} />}
              title="No products yet"
              sub="Products added by shopkeepers will appear here automatically."
              actionLabel="Refresh"
              onAction={refetch}
            />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const searchExpress = { backgroundColor: C.blue, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 };

function CategoryShortcut({ category }: { category: LiveCategory }) {
  return (
    <TouchableOpacity style={styles.catItem} activeOpacity={0.7} onPress={() => router.push(`/category/${category.id}` as never)}>
      <View style={[styles.catCircle, { backgroundColor: category.soft }]}>
        {category.imageUrl ? (
          <Image source={category.imageUrl} style={StyleSheet.absoluteFill} contentFit="cover" transition={160} accessibilityLabel={category.title} />
        ) : (
          <category.icon size={22} color={category.tint} strokeWidth={1.8} />
        )}
      </View>
      <Text style={styles.catName} numberOfLines={2}>{category.title}</Text>
    </TouchableOpacity>
  );
}

function HRow({ products }: { products: LiveProduct[] }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 16 }}>
      {products.map(product => (
        <LiveProductCard key={product.id} product={product} width={152} />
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
    borderRadius: 20, padding: 18, flexDirection: 'row', alignItems: 'flex-end',
    marginRight: 12, overflow: 'hidden', backgroundColor: C.dark, minHeight: 168,
  },
  bannerScrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(9,26,18,0.52)' },
  bannerChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.2)' },
  bannerChipText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5, color: '#fff' },
  bannerTitle: { fontSize: 21, fontWeight: '900', marginTop: 10, letterSpacing: -0.4, color: '#fff' },
  bannerSub: { fontSize: 12, marginTop: 5, lineHeight: 17, color: 'rgba(255,255,255,0.85)' },
  bannerCta: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, marginTop: 14, alignSelf: 'flex-start' },
  bannerCtaText: { fontSize: 11.5, fontWeight: '800', color: C.ink },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#D9D5CA' },
  dotActive: { width: 18, backgroundColor: C.primary },
  catItem: { alignItems: 'center', width: 66 },
  catCircle: {
    width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)', overflow: 'hidden',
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
