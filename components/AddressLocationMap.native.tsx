import type { AddressLocationMapProps } from '@/components/AddressLocationMap.types';
import MapView, { Marker } from 'react-native-maps';

export default function AddressLocationMap({ style, initialRegion, coordinate, onCoordinateChange }: AddressLocationMapProps) {
  return (
    <MapView
      style={style}
      initialRegion={initialRegion}
      onPress={event => onCoordinateChange(event.nativeEvent.coordinate)}
      showsUserLocation
      showsMyLocationButton={false}
    >
      {coordinate ? <Marker coordinate={coordinate} /> : null}
    </MapView>
  );
}
