import C from '@/constants/colors';
import { byId } from '@/data/catalog';
import { getServerCart, getServerCartItemCount } from '@/services/commerce';
import { useStore } from '@/store/StoreContext';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router, useSegments } from 'expo-router';
import { ChevronRight, ShoppingCart } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HIDDEN_ROUTES = new Set(['index', 'onboarding', 'login', 'cart', 'checkout', 'payment', 'order-success', 'addresses']);

export default function FloatingCartBar() {
  const { token, user, cart, totals } = useStore();
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const currentRoute = segments[segments.length - 1];
  const serverCartQuery = useQuery({
    queryKey: ['inventory', 'cart', user?.id],
    queryFn: () => getServerCart(token!),
    enabled: !!token,
    staleTime: 15 * 1000,
  });

  const serverCart = serverCartQuery.data;
  const serverItemCount = getServerCartItemCount(serverCart);

  if (HIDDEN_ROUTES.has(currentRoute) || (!token && totals.itemCount === 0) || (token && serverItemCount === 0)) {
    return null;
  }

  const itemCount = token ? serverItemCount : totals.itemCount;
  const total = token ? serverCart?.total ?? 0 : totals.total;
  const firstItem = serverCart?.items[0];
  const image = firstItem?.imageUrl
    || firstItem?.item?.featuredImage
    || firstItem?.item?.images?.[0]
    || firstItem?.variant?.images?.[0];
  const localProduct = !token && cart[0] ? byId(cart[0].productId) : null;
  const LocalIcon = localProduct?.icon;

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <TouchableOpacity
        style={[styles.bar, { bottom: insets.bottom + 68 }]}
        onPress={() => router.push('/cart' as never)}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel={`View cart with ${itemCount} item${itemCount === 1 ? '' : 's'}`}
      >
        <View style={styles.thumb}>
          {image ? (
            <Image source={{ uri: image }} style={styles.image} contentFit="contain" accessibilityLabel="Cart product" />
          ) : LocalIcon ? (
            <LocalIcon size={20} color={C.primary} strokeWidth={2.2} />
          ) : (
            <ShoppingCart size={19} color={C.primary} strokeWidth={2.2} />
          )}
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>View cart</Text>
          <Text style={styles.sub}>{itemCount} item{itemCount === 1 ? '' : 's'} · ₹{total.toLocaleString('en-IN')}</Text>
        </View>
        <ChevronRight size={22} color="#fff" strokeWidth={2.6} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    width: '72%',
    minHeight: 58,
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 30,
    backgroundColor: C.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
  },
  thumb: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  localIcon: { fontSize: 22 },
  copy: { flex: 1, marginLeft: 10 },
  title: { color: '#fff', fontSize: 15, fontWeight: '900' },
  sub: { color: 'rgba(255,255,255,0.86)', fontSize: 11.5, fontWeight: '700', marginTop: 2 },
});
