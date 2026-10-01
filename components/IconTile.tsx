import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Zap } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import C from '@/constants/colors';

/** Soft-tinted tile that stands in for a product photo, with optional badges. */
export default function IconTile({ icon: Icon, tint, soft, size = 110, radius = 14, badge, quick }: {
  icon: LucideIcon; tint: string; soft: string; size?: number; radius?: number;
  badge?: string; quick?: boolean;
}) {
  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: radius, backgroundColor: soft }]}>
      <View style={[styles.halo, { width: size * 0.72, height: size * 0.72, borderRadius: size * 0.36, backgroundColor: 'rgba(255,255,255,0.55)' }]} />
      <Icon size={size * 0.44} color={tint} strokeWidth={1.5} />
      {badge ? (
        <View style={styles.offBadge}>
          <Text style={styles.offText}>{badge}</Text>
        </View>
      ) : null}
      {quick ? (
        <View style={styles.quickBadge}>
          <Zap size={8} color="#fff" fill="#fff" strokeWidth={0} />
          <Text style={styles.quickText}>10 MIN</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  halo: { position: 'absolute' },
  offBadge: {
    position: 'absolute', top: 7, left: 7, backgroundColor: C.accent,
    paddingHorizontal: 6, paddingVertical: 2.5, borderRadius: 6,
  },
  offText: { color: '#fff', fontSize: 9.5, fontWeight: '800', letterSpacing: 0.2 },
  quickBadge: {
    position: 'absolute', bottom: 7, left: 7, flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: 'rgba(18,33,26,0.85)', paddingHorizontal: 6, paddingVertical: 2.5, borderRadius: 6,
  },
  quickText: { color: '#fff', fontSize: 8, fontWeight: '800', letterSpacing: 0.4 },
});
