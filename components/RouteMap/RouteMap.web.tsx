import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

export type RouteMapProps = {
  style?: StyleProp<ViewStyle>;
  initialRegion: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  pickup: { latitude: number; longitude: number };
  dropoff: { latitude: number; longitude: number };
  scrollEnabled?: boolean;
};

export function RouteMap({ style, pickup, dropoff }: RouteMapProps) {
  return (
    <View style={[styles.fallback, style]}>
      <FontAwesome5 name="map-marked-alt" size={24} color="#34D399" />
      <Text style={styles.title}>Mapa da Rota (Preview Web)</Text>
      <Text style={styles.coords}>
        Coleta: {pickup?.latitude != null ? pickup.latitude.toFixed(4) : '--'},{' '}
        {pickup?.longitude != null ? pickup.longitude.toFixed(4) : '--'}
      </Text>
      <Text style={styles.coords}>
        Entrega: {dropoff?.latitude != null ? dropoff.latitude.toFixed(4) : '--'},{' '}
        {dropoff?.longitude != null ? dropoff.longitude.toFixed(4) : '--'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: '#2D3748',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 4,
  },
  title: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  coords: {
    color: '#A0AEC0',
    fontSize: 11,
  },
});
