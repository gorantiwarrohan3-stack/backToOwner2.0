import type { RefObject } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { MapMarker } from '@/components/MapMarker';
import { DEFAULT_REGION, PINNED_LOCATION, getBuilding, type SafeZone } from '@/data/repository';
import { getMapStyle, useTheme } from '@/theme';
import type { BuildingGroup } from '@/utils/mapPins';

export interface CampusMapProps {
  mapRef: RefObject<MapView | null>;
  groups: BuildingGroup[];
  zones: readonly SafeZone[];
  selectedBuildingId?: string;
  selectedZoneId?: string;
  showsUserLocation: boolean;
  onMapReady: () => void;
  onMapPress: () => void;
  onBuildingPress: (id: string) => void;
  onZonePress: (id: string) => void;
}

/** The one MapView. Filters change `groups` / `zones`; the map itself is never remounted. */
export function CampusMap({
  mapRef,
  groups,
  zones,
  selectedBuildingId,
  selectedZoneId,
  showsUserLocation,
  onMapReady,
  onMapPress,
  onBuildingPress,
  onZonePress,
}: CampusMapProps) {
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
      onPress={onMapPress}
    >
      {groups.map((g) => {
        const b = getBuilding(g.buildingId);
        const at = b ?? g.pin;
        if (!at) return null;
        return (
          <MapMarker
            key={`bldg-${g.id}`}
            id={g.id}
            latitude={at.latitude}
            longitude={at.longitude}
            kind={g.kind}
            count={g.items.length}
            highlighted={g.id === selectedBuildingId}
            label={b ? b.name : PINNED_LOCATION}
            side={b ? 'left' : 'center'}
            onPressId={onBuildingPress}
          />
        );
      })}
      {zones.map((z) => (
        <MapMarker
          key={`zone-${z.id}`}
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
