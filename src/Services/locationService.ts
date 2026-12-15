import { Linking } from 'react-native';
import * as Location from 'expo-location';
import type { ShopLocation } from '../types/models';

export async function captureCurrentShopLocation(): Promise<ShopLocation> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission denied. Please allow location access to pin your shop.');
  }

  const pos = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });

  return {
    latitude: Number(pos.coords.latitude.toFixed(6)),
    longitude: Number(pos.coords.longitude.toFixed(6)),
    capturedAt: new Date().toISOString(),
  };
}

export async function openLocationInMaps(location: Pick<ShopLocation, 'latitude' | 'longitude'>): Promise<void> {
  const url = `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`;
  await Linking.openURL(url);
}

export function formatCoordinates(location: Pick<ShopLocation, 'latitude' | 'longitude'>): string {
  return `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`;
}
