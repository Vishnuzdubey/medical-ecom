import React from 'react';
import { Tabs } from 'expo-router';
import { Home, LayoutGrid, Zap, Package, CircleUserRound } from 'lucide-react-native';
import C from '@/constants/colors';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: '#A9ADA6',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: C.line,
          borderTopWidth: 1,
          elevation: 0,
        },
        tabBarLabelStyle: { fontSize: 10.5, fontWeight: '700', letterSpacing: 0.1 },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Home size={size - 2} color={color} strokeWidth={2.1} /> }} />
      <Tabs.Screen name="categories" options={{ title: 'Categories', tabBarIcon: ({ color, size }) => <LayoutGrid size={size - 2} color={color} strokeWidth={2.1} /> }} />
      <Tabs.Screen name="quick" options={{ title: 'Express', tabBarIcon: ({ color, size }) => <Zap size={size - 2} color={color} strokeWidth={2.1} /> }} />
      <Tabs.Screen name="orders" options={{ title: 'My Orders', tabBarIcon: ({ color, size }) => <Package size={size - 2} color={color} strokeWidth={2.1} /> }} />
      <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: ({ color, size }) => <CircleUserRound size={size - 2} color={color} strokeWidth={2.1} /> }} />
    </Tabs>
  );
}
