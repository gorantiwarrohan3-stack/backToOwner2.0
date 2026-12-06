import type { RefObject } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { MapMarker } from '@/components/MapMarker';
import { DEFAULT_REGION, type SafeZone } from '@/data/repository';
import { getMapStyle, useTheme } from '@/theme';

export interface PickupMapProps {
  mapRef: RefObject<MapView | null>;
  zones: readonly SafeZone[];
  selectedZoneId: string;
  showsUserLocation: boolean;
  onMapReady: () => void;
  onZonePress: (id: string) => void;
}

/** T2-5 map: the three Safe Zone shield pins, the selected one highlighted, plus the blue dot. */
export function PickupMap({
  mapRef,
  zones,
  selectedZoneId,
  showsUserLocation,
  onMapReady,
  onZonePress,
}: PickupMapProps) {
  const { isDark } = useTheme();
  return (
    <MapView
      ref={mapRef}
      provider={PROVIDER_GOOGLE}
      style={StyleSheet.absoluteFill}
      initialRegion={DEFAULT_REGION}
      customMapStyle={getMapStyle(isDark)}
      showsUserLocation={showsUserLocation}
      showsMyLocationButton={false}
      toolbarEnabled={false}
      onMapReady={onMapReady}
    >
      {zones.map((z) => (
        <MapMarker
          key={z.id}
          id={z.id}
          latitude={z.latitude}
          longitude={z.longitude}
          kind="safezone"
          highlighted={z.id === selectedZoneId}
          label={z.name}
          side="right"
          onPressId={onZonePress}
        />
      ))}
    </MapView>
  );
}
