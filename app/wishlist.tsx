import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { ArrowLeft, Heart } from 'lucide-react-native';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import { byId } from '@/data/catalog';
import ProductCard from '@/components/ProductCard';
import { EmptyState } from '@/components/ui';
import type { Product } from '@/types';

export default function WishlistScreen() {
  const { wishlist } = useStore();
  const insets = useSafeAreaInsets();
  const items = wishlist.map(byId).filter((p): p is Product => Boolean(p));

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>My Wishlist</Text>
          <Text style={styles.sub}>{items.length} saved item{items.length !== 1 ? 's' : ''}</Text>
        </View>
      </View>

      {items.length === 0 ? (
        <EmptyState
          icon={<Heart size={30} color={C.danger} fill={C.dangerSoft} strokeWidth={1.8} />}
          title="Nothing saved yet"
          sub="Tap the heart on any product to save it here for later."
          actionLabel="Discover Products"
          onAction={() => router.replace('/(tabs)/home' as never)}
        />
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 12 },
  back: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '900', color: C.ink, letterSpacing: -0.3 },
  sub: { fontSize: 11.5, color: C.sub, marginTop: 1 },
});
