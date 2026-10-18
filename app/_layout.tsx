import React from 'react';
import FloatingCartBar from '@/components/FloatingCartBar';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StoreProvider } from '@/store/StoreContext';
import C from '@/constants/colors';

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <StoreProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="login" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="search" />
          <Stack.Screen name="cart" />
          <Stack.Screen name="checkout" />
          <Stack.Screen name="payment" />
          <Stack.Screen name="order-success" />
          <Stack.Screen name="order-tracking" />
          <Stack.Screen name="wishlist" />
          <Stack.Screen name="offers" />
          <Stack.Screen name="addresses" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="refer" />
          <Stack.Screen name="coupons" />
          <Stack.Screen name="category/[id]" />
          <Stack.Screen name="product/[id]" />
        </Stack>
        <FloatingCartBar />
      </StoreProvider>
    </QueryClientProvider>
  );
}
