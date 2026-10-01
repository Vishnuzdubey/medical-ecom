import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { ArrowLeft, BadgePercent, ChevronRight } from 'lucide-react-native';
import C from '@/constants/colors';
import { DEALS, COUPONS } from '@/data/catalog';
import ProductCard from '@/components/ProductCard';

const { width } = Dimensions.get('window');

export default function OffersScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Deals & Offers</Text>
          <Text style={styles.sub}>Lowest prices, updated daily</Text>
        </View>
        <View style={styles.headIcon}><BadgePercent size={18} color={C.accent} strokeWidth={2.1} /></View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
        {/* Hero promo strip */}
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} snapToInterval={width - 32} decelerationRate="fast" contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
          <View style={[styles.promo, { backgroundColor: C.accent }]}>
            <Text style={styles.promoKicker}>THIS WEEK ONLY</Text>
            <Text style={styles.promoTitle}>Up to 60% off{'\n'}Home Essentials</Text>
            <Text style={styles.promoSub}>Cleaning, kitchen & personal care</Text>
          </View>
          <View style={[styles.promo, { backgroundColor: C.dark }]}>
            <Text style={[styles.promoKicker, { color: C.gold }]}>FIRST ORDER</Text>
            <Text style={[styles.promoTitle, { color: '#fff' }]}>Flat ₹100 off{'\n'}above ₹599</Text>
            <Text style={styles.promoSub}>Code FIRST100 · applies automatically</Text>
          </View>
        </ScrollView>

        {/* Coupon strip */}
        <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Coupons for you</Text>
            <TouchableOpacity onPress={() => router.push('/coupons' as never)} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              <Text style={styles.seeAll}>See all</Text>
              <ChevronRight size={13} color={C.primary} strokeWidth={2.4} />
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 16 }}>
            {COUPONS.map(cp => (
              <View key={cp.code} style={styles.couponChip}>
                <Text style={styles.couponCode}>{cp.code}</Text>
                <Text style={styles.couponLabel}>{cp.label}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Deal products */}
        <View style={{ paddingHorizontal: 16, marginTop: 24 }}>
          <Text style={styles.sectionTitle}>Today's biggest discounts</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 14 }}>
            {DEALS.map(p => (
              <View key={p.id} style={{ width: '47.5%' }}>
                <ProductCard product={p} />
              </View>
            ))}
          </View>
        </View>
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
  headIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: C.accentSoft, alignItems: 'center', justifyContent: 'center' },
  promo: { width: width - 32, borderRadius: 20, padding: 22, marginRight: 12 },
  promoKicker: { color: 'rgba(255,255,255,0.8)', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  promoTitle: { color: '#fff', fontSize: 25, fontWeight: '900', marginTop: 10, lineHeight: 30, letterSpacing: -0.4 },
  promoSub: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 9 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 11 },
  sectionTitle: { fontSize: 16.5, fontWeight: '800', color: C.ink, letterSpacing: -0.2 },
  seeAll: { fontSize: 12.5, fontWeight: '800', color: C.primary },
  couponChip: {
    backgroundColor: '#fff', borderRadius: 14, padding: 13, borderWidth: 1.2,
    borderStyle: 'dashed', borderColor: 'rgba(244,98,14,0.4)', minWidth: 130,
  },
  couponCode: { fontSize: 13.5, fontWeight: '900', color: C.accent, letterSpacing: 0.8 },
  couponLabel: { fontSize: 11, color: C.sub, marginTop: 4, fontWeight: '600' },
});
