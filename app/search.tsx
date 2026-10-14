import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Search as SearchIcon, X, TrendingUp, SearchX } from 'lucide-react-native';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import { useLiveCatalog } from '@/hooks/useLiveCatalog';
import { toLiveProduct } from '@/services/catalog-view';
import { searchInventoryItems } from '@/services/inventory';
import LiveProductCard from '@/components/LiveProductCard';
import { EmptyState } from '@/components/ui';

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const { token, user } = useStore();
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const { products, categories } = useLiveCatalog();

  useEffect(() => {
    const term = q.trim();
    const timer = setTimeout(() => setDebounced(term), 320);
    return () => clearTimeout(timer);
  }, [q]);

  const searchEnabled = debounced.length >= 2 && !!token;
  const searchQuery = useQuery({
    queryKey: ['inventory', 'search', user?.id, debounced],
    queryFn: () => searchInventoryItems(token!, debounced),
    enabled: searchEnabled,
    staleTime: 60 * 1000,
  });

  const trending = useMemo(
    () => (categories.length ? categories.slice(0, 8).map(category => category.title) : products.slice(0, 8).map(product => product.title.split(' ')[0])),
    [categories, products],
  );

  const results = useMemo(
    () => (searchQuery.data ?? []).map(toLiveProduct),
    [searchQuery.data],
  );

  const searching = searchEnabled && searchQuery.isFetching;
  const showSearchError = searchEnabled && searchQuery.isError;
  const showLoading = searchEnabled && searchQuery.isLoading;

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
            <Text style={[styles.label, { marginBottom: 0 }]}>TRENDING IN OUR SHOPS</Text>
          </View>
          <View style={styles.chips}>
            {trending.map(t => (
              <TouchableOpacity key={t} style={[styles.chip, styles.chipTrending]} onPress={() => commit(t)} activeOpacity={0.7}>
                <Text style={[styles.chipText, { color: C.accent }]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      ) : showLoading ? (
        <View style={styles.state}><ActivityIndicator color={C.primary} /><Text style={styles.stateText}>Searching products</Text></View>
      ) : showSearchError ? (
        <EmptyState
          icon={<SearchX size={30} color={C.sub} strokeWidth={1.8} />}
          title="Search unavailable"
          sub={searchQuery.error?.message ?? 'Unable to search right now.'}
          actionLabel="Try Again"
          onAction={() => { void searchQuery.refetch(); }}
        />
      ) : results.length === 0 ? (
        <EmptyState
          icon={<SearchX size={30} color={C.sub} strokeWidth={1.8} />}
          title={`No results for “${debounced}”`}
          sub="Check the spelling or try a different product, brand or shop name."
          actionLabel="Clear Search"
          onAction={() => setQ('')}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.countRow}>
            <Text style={styles.count}>{results.length} result{results.length !== 1 ? 's' : ''} for “{debounced}”</Text>
            {searching ? <ActivityIndicator size="small" color={C.primary} /> : null}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {results.map(product => (
              <View key={product.id} style={{ width: '47.5%' }}>
                <LiveProductCard product={product} />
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
  countRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  count: { fontSize: 12, fontWeight: '700', color: C.sub },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingBottom: 60 },
  stateText: { fontSize: 12.5, color: C.sub, fontWeight: '600' },
});
