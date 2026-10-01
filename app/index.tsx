import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { router, Stack } from 'expo-router';
import { ShoppingBasket, Zap } from 'lucide-react-native';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';

const { width } = Dimensions.get('window');

/** Animated splash — routes based on onboarding / auth state. */
export default function Splash() {
  const { hydrated, onboarded, user } = useStore();
  const scale = useRef(new Animated.Value(0.55)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(bar, { toValue: 1, duration: 1400, useNativeDriver: false }),
    ]).start();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => {
      if (!onboarded) router.replace('/onboarding' as never);
      else if (!user) router.replace('/login' as never);
      else router.replace('/(tabs)/home' as never);
    }, 1700);
    return () => clearTimeout(t);
  }, [hydrated, onboarded, user]);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Animated.View style={[styles.logoWrap, { transform: [{ scale }], opacity }]}>
        <View style={styles.logo}>
          <ShoppingBasket size={38} color="#fff" strokeWidth={1.8} />
        </View>
        <View style={styles.nameRow}>
          <Text style={styles.name}>Ghar</Text>
          <Text style={[styles.name, { color: C.primary }]}>Kart</Text>
        </View>
        <Text style={styles.tagline}>Groceries & home essentials, delivered fresh</Text>
      </Animated.View>
      <Animated.View style={[styles.progress, { opacity }]}>
        <Animated.View style={[styles.progressFill, { width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
      </Animated.View>
      <Animated.View style={[styles.foot, { opacity }]}>
        <Zap size={12} color={C.gold} fill={C.gold} strokeWidth={0} />
        <Text style={styles.footText}>Express delivery in 10 minutes</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  logoWrap: { alignItems: 'center', marginTop: -60 },
  logo: {
    width: 92, height: 92, borderRadius: 28, backgroundColor: C.primary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: C.primary, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10,
  },
  nameRow: { flexDirection: 'row', marginTop: 18 },
  name: { fontSize: 32, fontWeight: '900', color: C.ink, letterSpacing: -0.8 },
  tagline: { fontSize: 12.5, color: C.sub, marginTop: 6, fontWeight: '500' },
  progress: {
    width: width * 0.4, height: 4, borderRadius: 2, backgroundColor: C.line,
    marginTop: 42, overflow: 'hidden',
  },
  progressFill: { height: 4, borderRadius: 2, backgroundColor: C.primary },
  foot: { position: 'absolute', bottom: 46, flexDirection: 'row', alignItems: 'center', gap: 5 },
  footText: { fontSize: 11.5, color: C.sub, fontWeight: '600' },
});
