import type { AddressLocationMapProps } from '@/components/AddressLocationMap.types';
import C from '@/constants/colors';
import { StyleSheet, Text, View } from 'react-native';

export default function AddressLocationMap({ style }: AddressLocationMapProps) {
  return (
    <View style={[style, styles.fallback]}>
      <Text style={styles.message}>Map selection is available in the Android and iOS app. You can enter coordinates or use your current location.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  message: { color: C.sub, fontSize: 12, fontWeight: '600', lineHeight: 18, textAlign: 'center' },
});
