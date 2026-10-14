import C from '@/constants/colors';
import { BRAND } from '@/constants/brand';
import { LogoMark } from '@/components/Logo';
import { useStore } from '@/store/StoreContext';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  Bell,
  ChevronRight,
  HelpCircle, LogOut,
  MapPin,
  Package,
  ShieldCheck,
  Ticket,
} from 'lucide-react-native';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AccountScreen() {
  const { user, orders, wishlist, notifications, logout } = useStore();
  const insets = useSafeAreaInsets();
  const unread = notifications.filter(n => !n.read).length;

  const LINKS = [
    { icon: Package, label: 'My Orders', sub: 'Track & reorder', onPress: () => router.push('/(tabs)/orders' as never) },
    // { icon: Heart, label: 'Wishlist', sub: `${wishlist.length} saved item${wishlist.length !== 1 ? 's' : ''}`, onPress: () => router.push('/wishlist' as never) },
    // { icon: BadgePercent, label: 'Offers', sub: 'Deals of the week', onPress: () => router.push('/offers' as never) },
    { icon: Ticket, label: 'Coupons', sub: 'Apply & save more', onPress: () => router.push('/coupons' as never) },
    { icon: MapPin, label: 'Addresses', sub: 'Delivery locations', onPress: () => router.push('/addresses' as never) },
    { icon: Bell, label: 'Notifications', sub: unread ? `${unread} unread` : 'All caught up', badge: unread, onPress: () => router.push('/notifications' as never) },
    // { icon: Gift, label: 'Refer & Earn', sub: 'Get ₹100 per friend', onPress: () => router.push('/refer' as never) },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />

      {/* Green profile header */}
      <View style={[styles.hero, { paddingTop: insets.top + 14 }]}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{(user?.name ?? 'M')[0]}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.name ?? 'Guest'}</Text>
          <Text style={styles.phone}>{user?.email ?? 'Login to view account'}</Text>
        </View>
        <View style={styles.verified}>
          <ShieldCheck size={12} color="#fff" strokeWidth={2.4} />
          <Text style={styles.verifiedText}>Verified</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 20 }} showsVerticalScrollIndicator={false}>
        {/* Brand strip */}
        <View style={styles.brandStrip}>
          <LogoMark size={38} radius={12} />
          <View style={{ flex: 1 }}>
            <Text style={styles.brandName}>{BRAND.name}</Text>
            <Text style={styles.brandSub}>{BRAND.tagline}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{orders.length}</Text>
            <Text style={styles.statLbl}>Orders</Text>
          </View>
          <View style={[styles.stat, styles.statMid]}>
            <Text style={styles.statNum}>{wishlist.length}</Text>
            <Text style={styles.statLbl}>Wishlist</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNum}>₹{orders.reduce((s, o) => s + o.total, 0).toLocaleString('en-IN')}</Text>
            <Text style={styles.statLbl}>Total spent</Text>
          </View>
        </View>

        {/* Links */}
        <View style={styles.card}>
          {LINKS.map((l, i) => (
            <TouchableOpacity key={l.label} style={[styles.link, i < LINKS.length - 1 && styles.linkBorder]} onPress={l.onPress} activeOpacity={0.7}>
              <View style={styles.linkIcon}><l.icon size={17} color={C.ink} strokeWidth={2} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.linkLabel}>{l.label}</Text>
                <Text style={styles.linkSub}>{l.sub}</Text>
              </View>
              {l.badge ? (
                <View style={styles.linkBadge}><Text style={styles.linkBadgeText}>{l.badge}</Text></View>
              ) : null}
              <ChevronRight size={16} color={C.faint} strokeWidth={2.2} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Support + logout */}
        <View style={[styles.card, { marginTop: 12 }]}>
          <TouchableOpacity
            style={[styles.link, styles.linkBorder]}
            activeOpacity={0.7}
            onPress={() => Alert.alert('Help & Support', `Call us: ${BRAND.supportPhone} (toll-free, ${BRAND.supportHours})\nEmail: ${BRAND.supportEmail}`)}
          >
            <View style={styles.linkIcon}><HelpCircle size={17} color={C.ink} strokeWidth={2} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.linkLabel}>Help & Support</Text>
              <Text style={styles.linkSub}>FAQs, refunds & contact</Text>
            </View>
            <ChevronRight size={16} color={C.faint} strokeWidth={2.2} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.link} activeOpacity={0.7} onPress={() => Alert.alert('Log out', `Log out of ${BRAND.name}?`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Log out', style: 'destructive', onPress: () => { logout(); router.replace('/login' as never); } },
          ])}>
            <View style={[styles.linkIcon, { backgroundColor: C.dangerSoft }]}><LogOut size={17} color={C.danger} strokeWidth={2} /></View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.linkLabel, { color: C.danger }]}>Log Out</Text>
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>{BRAND.name} {BRAND.version} · Made for happy homes</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  hero: {
    backgroundColor: C.primary, paddingHorizontal: 18, paddingBottom: 26,
    borderBottomLeftRadius: 26, borderBottomRightRadius: 26,
    flexDirection: 'row', alignItems: 'center', gap: 14,
  },
  avatar: {
    width: 62, height: 62, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: { fontSize: 26, fontWeight: '900', color: '#fff' },
  brandStrip: {
    flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: '#fff',
    borderRadius: 16, padding: 12, borderWidth: 1, borderColor: C.line, marginBottom: 12,
  },
  brandName: { fontSize: 14.5, fontWeight: '900', color: C.ink, letterSpacing: -0.2 },
  brandSub: { fontSize: 11.5, color: C.sub, marginTop: 2 },
  name: { color: '#fff', fontSize: 19, fontWeight: '900', letterSpacing: -0.3 },
  phone: { color: 'rgba(255,255,255,0.75)', fontSize: 12.5, marginTop: 3, fontWeight: '600' },
  verified: {
    flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 9, paddingVertical: 6, borderRadius: 999,
  },
  verifiedText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  stats: {
    flexDirection: 'row', backgroundColor: '#fff', borderRadius: 18, padding: 16,
    borderWidth: 1, borderColor: C.line, marginTop: -14,
    shadowColor: '#1A1D1A', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  stat: { flex: 1, alignItems: 'center' },
  statMid: { borderLeftWidth: 1, borderLeftColor: C.line, borderRightWidth: 1, borderRightColor: C.line },
  statNum: { fontSize: 16, fontWeight: '900', color: C.ink },
  statLbl: { fontSize: 10.5, color: C.sub, marginTop: 2, fontWeight: '700' },
  card: { backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: C.line, overflow: 'hidden', marginTop: 12 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  linkBorder: { borderBottomWidth: 1, borderBottomColor: C.line },
  linkIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  linkLabel: { fontSize: 14, fontWeight: '800', color: C.ink },
  linkSub: { fontSize: 11.5, color: C.sub, marginTop: 1 },
  linkBadge: { backgroundColor: C.danger, minWidth: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  linkBadgeText: { color: '#fff', fontSize: 9.5, fontWeight: '900' },
  version: { textAlign: 'center', fontSize: 11, color: C.faint, marginTop: 20, fontWeight: '600' },
});
