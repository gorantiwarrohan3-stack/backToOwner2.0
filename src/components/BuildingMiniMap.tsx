import { useEffect, useRef } from 'react';
import { Pressable, View } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { DEFAULT_REGION, listBuildings } from '@/data/repository';
import { useMapReady } from '@/hooks/useMapReady';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { getMapStyle, radius, sizes, spacing, useTheme } from '@/theme';
import { hasMapsKey } from '@/utils/mapsKey';
import { Icon } from './Icon';
import { MapMarker } from './MapMarker';
import { MapSkeleton } from './MapSkeleton';
import { MapUnavailable } from './MapUnavailable';

export interface BuildingMiniMapProps {
  selectedBuildingId?: string;
  /** Only true once location permission is granted (a blue dot without it can crash). */
  showsUserLocation: boolean;
  onSelectBuilding: (id: string) => void;
  /** Spot the user dropped in the full-screen picker. */
  pin?: { latitude: number; longitude: number };
  /** Opens the full-screen picker (expand button or tapping the map). */
  onExpand: () => void;
}

const MAP_HEIGHT = 140;

/**
 * T1-4 map: campus building pins, the chosen building highlighted, the user's blue dot.
 * Every map gesture is off so the parent ScrollView keeps scrolling; pins still tap.
 */
export function BuildingMiniMap({
  selectedBuildingId,
  showsUserLocation,
  onSelectBuilding,
  pin,
  onExpand,
}: BuildingMiniMapProps) {
  const { colors, isDark } = useTheme();
  const keyOk = hasMapsKey();
  const { ready, failed, onMapReady } = useMapReady(keyOk);
  const reduceMotion = useReducedMotion();
  const mapRef = useRef<MapView>(null);
  const buildings = listBuildings();

  const fitAll = () => {
    mapRef.current?.fitToCoordinates([...buildings], {
      edgePadding: { top: 24, right: 24, bottom: 24, left: 24 },
      animated: false,
    });
    onMapReady();
  };

  useEffect(() => {
    const b = buildings.find((x) => x.id === selectedBuildingId);
    if (ready && b)
      mapRef.current?.animateCamera({ center: b }, { duration: reduceMotion ? 0 : 300 });
    // buildings is a constant list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBuildingId, ready, reduceMotion]);

  if (!keyOk || failed) {
    return (
      <MapUnavailable
        compact
        selectedBuildingId={selectedBuildingId}
        onSelectBuilding={onSelectBuilding}
      />
    );
  }

  return (
    <View
      accessibilityLabel="Campus map"
      style={{
        height: MAP_HEIGHT,
        borderRadius: radius.card,
        overflow: 'hidden',
      }}
    >
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        initialRegion={DEFAULT_REGION}
        customMapStyle={getMapStyle(isDark)}
        showsUserLocation={showsUserLocation}
        showsMyLocationButton={false}
        scrollEnabled={false}
        zoomEnabled={false}
        pitchEnabled={false}
        rotateEnabled={false}
        toolbarEnabled={false}
        moveOnMarkerPress={false}
        onMapReady={fitAll}
        onPress={onExpand}
      >
        {buildings.map((b) => (
          <MapMarker
            key={b.id}
            id={b.id}
            latitude={b.latitude}
            longitude={b.longitude}
            kind="building"
            size={sizes.miniPin}
            label={b.name}
            highlighted={b.id === selectedBuildingId}
            onPressId={onSelectBuilding}
          />
        ))}
        {pin ? (
          <MapMarker
            id="drop"
            latitude={pin.latitude}
            longitude={pin.longitude}
            kind="drop"
            size={sizes.miniPin}
            label="Dropped pin"
          />
        ) : null}
      </MapView>
      {ready ? null : <MapSkeleton />}
      <Pressable
        onPress={onExpand}
        accessibilityRole="button"
        accessibilityLabel="Expand map to drop a pin"
        style={{
          position: 'absolute',
          top: spacing.sm,
          right: spacing.sm,
          width: sizes.touch,
          height: sizes.touch,
          borderRadius: radius.button,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        <Icon name="maximize-2" size={18} />
      </Pressable>
    </View>
  );
}
