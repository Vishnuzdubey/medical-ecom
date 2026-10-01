import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronRight, LayoutGrid } from 'lucide-react-native';
import C from '@/constants/colors';
import { CATEGORIES, PRODUCTS_BY_CAT } from '@/data/catalog';

export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerIcon}><LayoutGrid size={19} color={C.primary} strokeWidth={2.1} /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Shop by Category</Text>
          <Text style={styles.sub}>Everything for your home, sorted neatly</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.grid, { paddingBottom: insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        {CATEGORIES.map(cat => {
          const count = PRODUCTS_BY_CAT(cat.id).length;
          return (
            <TouchableOpacity
              key={cat.id}
              style={styles.card}
              activeOpacity={0.75}
              onPress={() => router.push(`/category/${cat.id}` as never)}
            >
              <View style={[styles.tile, { backgroundColor: cat.soft }]}>
                <cat.icon size={30} color={cat.tint} strokeWidth={1.6} />
              </View>
              <Text style={styles.name} numberOfLines={2}>{cat.name}</Text>
              <View style={styles.foot}>
                <Text style={styles.count}>{count} items</Text>
                <ChevronRight size={13} color={C.faint} strokeWidth={2.4} />
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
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
  card: {
    width: '47.5%', backgroundColor: '#fff', borderRadius: 18, padding: 14,
    borderWidth: 1, borderColor: C.line,
    shadowColor: '#1A1D1A', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  tile: { width: 54, height: 54, borderRadius: 17, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  name: { fontSize: 14, fontWeight: '800', color: C.ink, lineHeight: 18, minHeight: 36 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  count: { fontSize: 11, fontWeight: '700', color: C.faint },
});
