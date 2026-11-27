import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { ChevronRight, Minus, Plus, Star } from 'lucide-react-native';
import C from '@/constants/colors';

/** Section header with optional "See all" action. */
export function SectionHeader({ title, sub, actionLabel, onAction }: {
  title: string; sub?: string; actionLabel?: string; onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {sub ? <Text style={styles.sectionSub}>{sub}</Text> : null}
      </View>
      {actionLabel && onAction ? (
        <TouchableOpacity style={styles.seeAll} onPress={onAction} activeOpacity={0.7} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.seeAllText}>{actionLabel}</Text>
          <ChevronRight size={14} color={C.primary} strokeWidth={2.5} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

/** Pulsing skeleton block for loading states. */
export function Skeleton({ w, h, r = 10, style }: { w: number | `${number}%`; h: number; r?: number; style?: object }) {
  const op = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(op, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(op, { toValue: 0.45, duration: 650, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [op]);
  return <Animated.View style={[{ width: w as number, height: h, borderRadius: r, backgroundColor: '#E9E6DE', opacity: op }, style]} />;
}

/** Empty / error state with optional call to action. */
export function EmptyState({ icon, title, sub, actionLabel, onAction }: {
  icon?: React.ReactNode; title: string; sub?: string; actionLabel?: string; onAction?: () => void;
}) {
  return (
    <View style={styles.empty}>
      {icon ? <View style={styles.emptyIcon}>{icon}</View> : null}
      <Text style={styles.emptyTitle}>{title}</Text>
      {sub ? <Text style={styles.emptySub}>{sub}</Text> : null}
      {actionLabel && onAction ? (
        <TouchableOpacity style={styles.emptyBtn} onPress={onAction} activeOpacity={0.8}>
          <Text style={styles.emptyBtnText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

/** Rating chip: ★ 4.5 (1.2k) */
export function RatingChip({ rating, reviews, small }: { rating: number; reviews?: number; small?: boolean }) {
  return (
    <View style={[styles.ratingChip, small && { paddingVertical: 2, paddingHorizontal: 6 }]}>
      <Star size={small ? 9 : 11} color="#B45309" fill="#F5B301" strokeWidth={0} />
      <Text style={[styles.ratingText, small && { fontSize: 10 }]}>{rating.toFixed(1)}</Text>
      {reviews !== undefined ? <Text style={[styles.ratingCount, small && { fontSize: 9 }]}>({formatReviews(reviews)})</Text> : null}
    </View>
  );
}

export function formatReviews(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`;
}

/** Quantity stepper for cart items. */
export function Stepper({ qty, onInc, onDec, small, disableDec = false, disableInc = false }: {
  qty: number; onInc: () => void; onDec: () => void; small?: boolean; disableDec?: boolean; disableInc?: boolean;
}) {
  return (
    <View style={[styles.stepper, small && { height: 30, borderRadius: 9 }]}>
      <TouchableOpacity onPress={onDec} disabled={disableDec} style={[styles.stepBtn, disableDec && styles.stepBtnDisabled]} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }} activeOpacity={0.6}>
        <Minus size={small ? 13 : 15} color="#fff" strokeWidth={2.6} />
      </TouchableOpacity>
      <Text style={[styles.stepQty, small && { fontSize: 12 }]}>{qty}</Text>
      <TouchableOpacity onPress={onInc} disabled={disableInc} style={[styles.stepBtn, disableInc && styles.stepBtnDisabled]} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }} activeOpacity={0.6}>
        <Plus size={small ? 13 : 15} color="#fff" strokeWidth={2.6} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: C.ink, letterSpacing: -0.3 },
  sectionSub: { fontSize: 12, color: C.sub, marginTop: 2 },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAllText: { fontSize: 13, fontWeight: '700', color: C.primary },
  empty: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 32 },
  emptyIcon: {
    width: 76, height: 76, borderRadius: 26, backgroundColor: C.primarySoft,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: C.ink },
  emptySub: { fontSize: 13, color: C.sub, textAlign: 'center', marginTop: 6, lineHeight: 19 },
  emptyBtn: {
    marginTop: 18, backgroundColor: C.primary, paddingHorizontal: 22, paddingVertical: 11, borderRadius: 999,
  },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  ratingChip: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: '#F5F1E8', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3, alignSelf: 'flex-start',
  },
  ratingText: { fontSize: 11.5, fontWeight: '800', color: '#7C5E10' },
  ratingCount: { fontSize: 10.5, color: C.faint, fontWeight: '600' },
  stepper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.primary, borderRadius: 11, height: 34,
  },
  stepBtn: { width: 32, height: '100%', alignItems: 'center', justifyContent: 'center' },
  stepBtnDisabled: { opacity: 0.45 },
  stepQty: { minWidth: 22, textAlign: 'center', color: '#fff', fontWeight: '800', fontSize: 13.5 },
});
