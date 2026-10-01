import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router, Stack } from 'expo-router';
import { TriangleAlert } from 'lucide-react-native';
import C from '@/constants/colors';

export default function NotFound() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.iconWrap}><TriangleAlert size={30} color={C.accent} strokeWidth={1.8} /></View>
      <Text style={styles.title}>Page not found</Text>
      <Text style={styles.sub}>The aisle you're looking for doesn't exist.</Text>
      <TouchableOpacity style={styles.btn} activeOpacity={0.85} onPress={() => router.replace('/(tabs)/home' as never)}>
        <Text style={styles.btnText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 32 },
  iconWrap: { width: 72, height: 72, borderRadius: 24, backgroundColor: C.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  title: { fontSize: 19, fontWeight: '900', color: C.ink },
  sub: { fontSize: 13, color: C.sub, marginTop: 6, textAlign: 'center' },
  btn: { marginTop: 22, backgroundColor: C.primary, paddingHorizontal: 24, paddingVertical: 13, borderRadius: 999 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 14 },
});
