import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { ArrowLeft, Bell, Package, BadgePercent, Info, CheckCheck } from 'lucide-react-native';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import type { NotificationKind } from '@/types';

const KIND_ICON: Record<NotificationKind, typeof Bell> = { order: Package, offer: BadgePercent, info: Info };
const KIND_META: Record<NotificationKind, { tint: string; soft: string }> = {
  order: { tint: C.primary, soft: C.primarySoft },
  offer: { tint: C.accent, soft: C.accentSoft },
  info: { tint: C.blue, soft: C.blueSoft },
};

export default function NotificationsScreen() {
  const { notifications, markAllRead } = useStore();
  const insets = useSafeAreaInsets();
  const unread = notifications.filter(n => !n.read).length;

  const timeAgo = (t: number) => {
    const mins = Math.floor((Date.now() - t) / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Notifications</Text>
          <Text style={styles.sub}>{unread ? `${unread} unread` : 'All caught up'}</Text>
        </View>
        {unread > 0 && (
          <TouchableOpacity style={styles.markAll} onPress={markAllRead} activeOpacity={0.7}>
            <CheckCheck size={13} color={C.primary} strokeWidth={2.4} />
            <Text style={styles.markAllText}>Mark read</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
        {notifications.map(n => {
          const Icon = KIND_ICON[n.kind];
          const meta = KIND_META[n.kind];
          return (
            <View key={n.id} style={[styles.card, !n.read && styles.cardUnread]}>
              <View style={[styles.icon, { backgroundColor: meta.soft }]}><Icon size={17} color={meta.tint} strokeWidth={2} /></View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.cardTitle} numberOfLines={1}>{n.title}</Text>
                  {!n.read && <View style={styles.dot} />}
                </View>
                <Text style={styles.body}>{n.body}</Text>
                <Text style={styles.time}>{timeAgo(n.time)}</Text>
              </View>
            </View>
          );
        })}
        {notifications.length === 0 && (
          <View style={{ alignItems: 'center', paddingTop: 80 }}>
            <Bell size={40} color="#C9C4B8" strokeWidth={1.5} />
            <Text style={{ marginTop: 14, fontSize: 15, fontWeight: '800', color: C.sub }}>No notifications</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 12 },
  back: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '900', color: C.ink, letterSpacing: -0.3 },
  sub: { fontSize: 11.5, color: C.sub, marginTop: 1 },
  markAll: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.primarySoft, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 999 },
  markAllText: { fontSize: 11.5, fontWeight: '800', color: C.primary },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 14, flexDirection: 'row', gap: 12, borderWidth: 1, borderColor: C.line, marginBottom: 11 },
  cardUnread: { borderColor: 'rgba(11,122,67,0.25)', backgroundColor: '#FDFCF8' },
  icon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 13.5, fontWeight: '800', color: C.ink, flexShrink: 1 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.primary },
  body: { fontSize: 12, color: C.sub, marginTop: 3, lineHeight: 17 },
  time: { fontSize: 10.5, color: C.faint, marginTop: 5, fontWeight: '700' },
});
