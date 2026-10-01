import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { ArrowLeft, Search as SearchIcon, X, TrendingUp, SearchX } from 'lucide-react-native';
import C from '@/constants/colors';
import { ALL_PRODUCTS, PRODUCTS_BY_CAT, CATEGORIES } from '@/data/catalog';
import ProductCard from '@/components/ProductCard';
import { EmptyState } from '@/components/ui';

const TRENDING = ['Milk', 'Atta', 'Maggi', 'Ghee', 'Detergent', 'Coffee', 'Biscuits', 'Eggs'];

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const [recent, setRecent] = useState<string[]>([]);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (query.length < 2) return [];
    const catHit = CATEGORIES.find(c => c.name.toLowerCase().includes(query));
    const list = catHit ? [...PRODUCTS_BY_CAT(catHit.id), ...ALL_PRODUCTS.filter(p => !catHit || p.category !== catHit.id)] : ALL_PRODUCTS;
    return list.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query) ||
      p.category.includes(query),
    );
  }, [q]);

  const commit = (term: string) => {
    setQ(term);
    setRecent(r => [term, ...r.filter(t => t !== term)].slice(0, 6));
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={styles.inputWrap}>
          <SearchIcon size={17} color={C.sub} strokeWidth={2.2} />
          <TextInput
            style={styles.input}
            placeholder="Search 5,000+ products…"
            placeholderTextColor={C.faint}
            value={q}
            autoFocus
            onChangeText={setQ}
            onSubmitEditing={() => q.trim() && commit(q.trim())}
            returnKeyType="search"
          />
          {q.length > 0 && (
            <TouchableOpacity onPress={() => setQ('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <X size={16} color={C.faint} strokeWidth={2.4} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {q.trim().length < 2 ? (
        <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {recent.length > 0 && (
            <>
              <Text style={styles.label}>RECENT SEARCHES</Text>
              <View style={styles.chips}>
                {recent.map(t => (
                  <TouchableOpacity key={t} style={styles.chip} onPress={() => setQ(t)} activeOpacity={0.7}>
                    <Text style={styles.chipText}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
          <View style={[styles.labelRow, recent.length === 0 && { marginTop: 0 }]}>
            <TrendingUp size={14} color={C.accent} strokeWidth={2.4} />
            <Text style={[styles.label, { marginBottom: 0 }]}>TRENDING NEAR YOU</Text>
          </View>
          <View style={styles.chips}>
            {TRENDING.map(t => (
              <TouchableOpacity key={t} style={[styles.chip, styles.chipTrending]} onPress={() => commit(t)} activeOpacity={0.7}>
                <Text style={[styles.chipText, { color: C.accent }]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      ) : results.length === 0 ? (
        <EmptyState
          icon={<SearchX size={30} color={C.sub} strokeWidth={1.8} />}
          title={`No results for "${q}"`}
          sub="Check the spelling or try a more common term like 'milk' or 'atta'."
          actionLabel="Clear Search"
          onAction={() => setQ('')}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Text style={styles.count}>{results.length} result{results.length !== 1 ? 's' : ''} for "{q}"</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {results.map(p => (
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
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: C.bg },
  back: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  inputWrap: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: '#fff',
    borderRadius: 14, paddingHorizontal: 13, height: 44, borderWidth: 1.4, borderColor: C.primary,
  },
  input: { flex: 1, fontSize: 14.5, fontWeight: '600', color: C.ink },
  label: { fontSize: 11, fontWeight: '800', color: C.faint, letterSpacing: 1, marginBottom: 10 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 26, marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999 },
  chipTrending: { backgroundColor: C.accentSoft, borderColor: 'rgba(244,98,14,0.18)' },
  chipText: { fontSize: 12.5, fontWeight: '700', color: C.ink },
  grid: { padding: 16, paddingTop: 8 },
  count: { fontSize: 12, fontWeight: '700', color: C.sub, marginBottom: 12 },
});
