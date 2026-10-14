import React from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import C from '@/constants/colors';
import { LOGO } from '@/constants/brand';

/** Brand logo mark, rendered as a crisp rounded tile. */
export function LogoMark({ size = 40, radius, style }: { size?: number; radius?: number; style?: object }) {
  const corner = radius ?? Math.round(size * 0.3);
  return (
    <Image
      source={LOGO}
      style={[{ width: size, height: size, borderRadius: corner, backgroundColor: '#fff' }, style]}
      contentFit="contain"
      transition={120}
      accessibilityLabel="Manav Sawa Ecart logo"
    />
  );
}

/** Logo plus wordmark, used in headers, splash and auth screens. */
export function LogoWordmark({ size = 40, textSize = 20, color = C.ink, style }: {
  size?: number;
  textSize?: number;
  color?: string;
  style?: object;
}) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 9 }, style]}>
      <LogoMark size={size} />
      <Text style={{ fontSize: textSize, fontWeight: '900', color, letterSpacing: -0.4 }}>
        Manav Sawa Ecart
      </Text>
    </View>
  );
}

export default LogoMark;
