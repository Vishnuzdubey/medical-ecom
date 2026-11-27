import type { StyleProp, ViewStyle } from 'react-native';

export interface AddressMapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export interface AddressMapCoordinate {
  latitude: number;
  longitude: number;
}

export interface AddressLocationMapProps {
  style?: StyleProp<ViewStyle>;
  initialRegion: AddressMapRegion;
  coordinate?: AddressMapCoordinate;
  onCoordinateChange: (coordinate: AddressMapCoordinate) => void;
}
