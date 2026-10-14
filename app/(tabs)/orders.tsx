import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import { Package, ChevronRight, Clock, Navigation, Store } from 'lucide-react-native';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import { getOrders } from '@/services/commerce';
import type { ServerOrderSummary } from '@/services/commerce';
import {
  formatMoney,
  formatOrderDate,
  isOrderCancelled,
  itemImage,
  orderStatusMeta,
  paymentLabel,
  summaryItemTitle,
} from '@/services/order-view';
import { EmptyState } from '@/components/ui';

export default function OrdersScreen() {
  const { token, user } = useStore();
  const insets = useSafeAreaInsets();
  const ordersQuery = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: () => getOrders(token!),
    enabled: !!token,
  });
  const orders = ordersQuery.data ?? [];

  const openOrder = (order: ServerOrderSummary) => {
    router.push({
      pathname: '/order-tracking',
      params: {
        id: order.id,
        status: order.status,
        createdAt: order.createdAt,
        paymentType: order.paymentType,
        grandTotal: String(order.grandTotal),
        shopname: order.shopkeeper?.shopname ?? '',
      },
    } as never);
  };

  const renderBody = () => {
    if (!token) {
      return (
        <EmptyState
          icon={<Package size={30} color={C.primary} strokeWidth={1.8} />}
          title="Sign in to see orders"
          sub="Your orders are linked to your account. Sign in to track them live."
          actionLabel="Sign In"
          onAction={() => router.push('/login' as never)}
        />
      );
    }
    if (ordersQuery.isLoading) {
      return (
        <View style={styles.state}>
          <ActivityIndicator color={C.primary} />
          <Text style={styles.stateText}>Loading your orders</Text>
        </View>
      );
    }
    if (ordersQuery.isError) {
      return (
        <EmptyState
          icon={<Package size={30} color={C.primary} strokeWidth={1.8} />}
          title="Orders didn’t load"
          sub={ordersQuery.error.message}
          actionLabel="Try Again"
          onAction={() => { void ordersQuery.refetch(); }}
        />
      );
    }
    if (orders.length === 0) {
      return (
        <EmptyState
          icon={<Package size={30} color={C.primary} strokeWidth={1.8} />}
          title="No orders yet"
          sub="Your grocery hauls will show up here once you place your first order."
          actionLabel="Start Shopping"
          onAction={() => router.replace('/(tabs)/home' as never)}
        />
      );
    }
    return (
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
        {orders.map(order => {
          const meta = orderStatusMeta(order.status);
          const cancelled = isOrderCancelled(order.status);
          const items = order.orderItems.slice(0, 4);
          const totalQty = order.orderItems.length;
          const extra = Math.max(0, totalQty - items.length);
          return (
            <TouchableOpacity key={order.id} style={styles.card} activeOpacity={0.8} onPress={() => openOrder(order)}>
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.orderId}>Order #{order.id.slice(0, 8).toUpperCase()}</Text>
                  <Text style={styles.orderDate}>
                    {formatOrderDate(order.createdAt)} · {totalQty} item{totalQty === 1 ? '' : 's'} · {paymentLabel(order.paymentType)}
                  </Text>
                </View>
                <View style={[styles.statusChip, { backgroundColor: meta.soft }]}>
                  <Text style={[styles.statusText, { color: meta.color }]}>{meta.label}</Text>
                </View>
              </View>

              {order.shopkeeper?.shopname ? (
                <View style={styles.shopRow}>
                  <Store size={12} color={C.sub} strokeWidth={2.2} />
                  <Text style={styles.shopName} numberOfLines={1}>{order.shopkeeper.shopname}</Text>
                </View>
              ) : null}

              <View style={styles.itemsRow}>
                {items.map((entry, index) => {
                  const image = itemImage(entry.item, entry.variant);
                  return (
                    <View key={`${order.id}-${index}`} style={styles.thumb}>
                      {image ? (
                        <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel={summaryItemTitle(entry)} />
                      ) : (
                        <Package size={18} color={C.faint} strokeWidth={1.8} />
                      )}
                    </View>
                  );
                })}
                {extra > 0 && (
                  <View style={styles.moreTile}><Text style={styles.moreText}>+{extra}</Text></View>
                )}
              </View>

              <View style={styles.cardBottom}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 }}>
                  {cancelled ? <Clock size={12} color={C.danger} strokeWidth={2.2} /> : order.status.toUpperCase() === 'OUT_FOR_DELIVERY' ? <Navigation size={12} color={C.accent} strokeWidth={2.4} /> : <Clock size={12} color={C.sub} strokeWidth={2.2} />}
                  <Text style={styles.eta} numberOfLines={1}>
                    {cancelled ? 'This order was not completed' : meta.label === 'Delivered' ? 'Delivered · thanks for shopping' : `${meta.label} · track this order`}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Text style={styles.total}>₹{formatMoney(order.grandTotal)}</Text>
                  <ChevronRight size={14} color={C.faint} strokeWidth={2.4} />
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>My Orders</Text>
        <Text style={styles.sub}>
          {orders.length > 0 ? `${orders.length} order${orders.length > 1 ? 's' : ''} · tap one to track it` : 'All your orders in one place'}
        </Text>
      </View>
      {renderBody()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 16, paddingBottom: 14 },
  title: { fontSize: 23, fontWeight: '900', color: C.ink, letterSpacing: -0.4 },
  sub: { fontSize: 12.5, color: C.sub, marginTop: 3 },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingBottom: 60 },
  stateText: { fontSize: 12.5, color: C.sub, fontWeight: '600' },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.line },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  orderId: { fontSize: 14.5, fontWeight: '800', color: C.ink },
  orderDate: { fontSize: 11.5, color: C.sub, marginTop: 2 },
  statusChip: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999 },
  statusText: { fontSize: 10.5, fontWeight: '800' },
  shopRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  shopName: { fontSize: 11.5, color: C.sub, fontWeight: '700', flex: 1 },
  itemsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  thumb: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: C.bg, overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line,
  },
  moreTile: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: C.line,
  },
  moreText: { fontSize: 11, fontWeight: '800', color: C.sub },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
  eta: { fontSize: 11.5, fontWeight: '700', color: C.sub, flex: 1 },
  total: { fontSize: 14, fontWeight: '900', color: C.ink },
});

