import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';

export type RouteMapProps = {
  style?: StyleProp<ViewStyle>;
  initialRegion: Region;
  pickup: { latitude: number; longitude: number };
  dropoff: { latitude: number; longitude: number };
  scrollEnabled?: boolean;
};

export function RouteMap({
  style,
  initialRegion,
  pickup,
  dropoff,
  scrollEnabled = true,
}: RouteMapProps) {
  return (
    <MapView
      style={style}
      initialRegion={initialRegion}
      scrollEnabled={scrollEnabled}
      provider={PROVIDER_GOOGLE}
    >
      <Marker coordinate={pickup} title="Coleta" pinColor="green" />
      <Marker coordinate={dropoff} title="Entrega" pinColor="red" />
    </MapView>
  );
}
