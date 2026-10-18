import React, { useState } from 'react';
import { Alert, View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { ArrowLeft, Heart } from 'lucide-react-native';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import { byId } from '@/data/catalog';
import ProductCard from '@/components/ProductCard';
import { EmptyState } from '@/components/ui';
import type { Product } from '@/types';
import LiveProductCard from '@/components/LiveProductCard';
import { useLiveCatalog } from '@/hooks/useLiveCatalog';
import { useQueryClient } from '@tanstack/react-query';

export default function WishlistScreen() {
  const { wishlist, wishlistItems, token, user, moveWishlistToCart, toggleWishlist } = useStore();
  const insets = useSafeAreaInsets();
  const { products } = useLiveCatalog();
  const queryClient = useQueryClient();
  const [movingId, setMovingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const liveItems = products.filter(product => wishlist.includes(product.id));
  const items = wishlist.map(byId).filter((p): p is Product => Boolean(p));
  const hasItems = token ? liveItems.length > 0 : items.length > 0;
  const savedCount = token ? liveItems.length : items.length;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>My Wishlist</Text>
          <Text style={styles.sub}>{savedCount} saved item{savedCount !== 1 ? 's' : ''}</Text>
        </View>
      </View>

      {!hasItems ? (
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
            {token ? liveItems.map(product => {
              const entry = wishlistItems.find(item => (item.productId ?? item.item?.id) === product.id);
              const variantId = entry?.variantId ?? entry?.variant?.id ?? product.defaultVariant?.id;
              return (
                <View key={product.id} style={{ width: '47.5%' }}>
                  <LiveProductCard product={product} />
                  <TouchableOpacity
                    style={styles.removeButton}
                    disabled={removingId === product.id}
                    onPress={() => {
                      if (!variantId) return;
                      setRemovingId(product.id);
                      toggleWishlist(product.id, variantId)
                        .catch(error => Alert.alert('Unable to remove', error instanceof Error ? error.message : 'Please try again.'))
                        .finally(() => setRemovingId(null));
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.removeButtonText}>{removingId === product.id ? 'Removing…' : 'Remove from wishlist'}</Text>
                  </TouchableOpacity>
                  {variantId ? (
                    <TouchableOpacity
                      style={styles.moveButton}
                      disabled={movingId === product.id}
                      onPress={() => {
                        if (!token) return;
                        setMovingId(product.id);
                        moveWishlistToCart(product.id, variantId)
                          .then(() => Promise.all([
                            queryClient.invalidateQueries({ queryKey: ['inventory', 'cart', user?.id] }),
                          ]))
                          .catch(() => {})
                          .finally(() => setMovingId(null));
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.moveButtonText}>{movingId === product.id ? 'Moving…' : 'Move to cart'}</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              );
            }) : items.map(p => (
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
  moveButton: { backgroundColor: C.primary, borderRadius: 10, paddingVertical: 8, alignItems: 'center', marginTop: 7 },
  moveButtonText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  removeButton: { borderWidth: 1, borderColor: C.line, backgroundColor: '#fff', borderRadius: 10, paddingVertical: 8, alignItems: 'center', marginTop: 7 },
  removeButtonText: { color: C.danger, fontSize: 11, fontWeight: '800' },
});
