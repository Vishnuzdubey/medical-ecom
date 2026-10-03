import { EmptyState } from '@/components/ui';
import C from '@/constants/colors';
import { getInventoryCategories } from '@/services/inventory';
import { useStore } from '@/store/StoreContext';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronRight, LayoutGrid, Package, RefreshCw } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const { token, user, hydrated } = useStore();
  const categoriesQuery = useQuery({
    queryKey: ['inventory', 'categories', user?.id],
    queryFn: () => getInventoryCategories(token!),
    enabled: hydrated && !!token,
  });

  const openLogin = () => router.replace('/login' as never);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerIcon}><LayoutGrid size={19} color={C.primary} strokeWidth={2.1} /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Shop by Category</Text>
          <Text style={styles.sub}>Browse the full catalogue</Text>
        </View>
      </View>

      {categoriesQuery.isLoading || !hydrated ? (
        <View style={styles.state}><ActivityIndicator color={C.primary} /><Text style={styles.stateText}>Loading categories</Text></View>
      ) : !token ? (
        <EmptyState icon={<Package size={28} color={C.primary} />} title="Sign in to browse" sub="Your account is needed to load the catalogue." actionLabel="Sign In" onAction={openLogin} />
      ) : categoriesQuery.isError ? (
        <EmptyState icon={<RefreshCw size={28} color={C.primary} />} title="Categories didn’t load" sub={categoriesQuery.error.message} actionLabel="Try Again" onAction={() => { void categoriesQuery.refetch(); }} />
      ) : categoriesQuery.data?.some(category => category.isActive) ? (
        <ScrollView contentContainerStyle={[styles.grid, { paddingBottom: insets.bottom + 20 }]} showsVerticalScrollIndicator={false}>
          {categoriesQuery.data.filter(category => category.isActive).map(category => (
            <TouchableOpacity
              key={category.id}
              style={styles.card}
              activeOpacity={0.75}
              onPress={() => router.push(`/category/${category.id}` as never)}
            >
              <View style={styles.tile}>
                {category.imageUrl ? (
                  <Image source={category.imageUrl} style={StyleSheet.absoluteFill} contentFit="cover" transition={160} accessibilityLabel={category.title} />
                ) : <Package size={28} color={C.primary} strokeWidth={1.6} />}
              </View>
              <Text style={styles.name} numberOfLines={2}>{category.title}</Text>
              <View style={styles.foot}>
                <Text style={styles.count} numberOfLines={2}>{category.description || 'Browse products'}</Text>
                <ChevronRight size={14} color={C.faint} strokeWidth={2.4} />
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <EmptyState icon={<Package size={28} color={C.primary} />} title="No categories yet" sub="There are no active categories to show." />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 14, backgroundColor: C.bg },
  headerIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 21, fontWeight: '900', color: C.ink, letterSpacing: -0.4 },
  sub: { fontSize: 12.5, color: C.sub, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, padding: 16, paddingTop: 4 },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  stateText: { color: C.sub, fontSize: 13, fontWeight: '600' },
  card: {
    width: '47.5%', backgroundColor: '#fff', borderRadius: 8, padding: 12,
    borderWidth: 1, borderColor: C.line,
    shadowColor: '#1A1D1A', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  tile: { width: '100%', aspectRatio: 1.55, borderRadius: 6, overflow: 'hidden', backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  name: { fontSize: 14, fontWeight: '800', color: C.ink, lineHeight: 18, minHeight: 36 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginTop: 5 },
  count: { flex: 1, fontSize: 10.5, fontWeight: '600', color: C.sub, lineHeight: 14 },
});
