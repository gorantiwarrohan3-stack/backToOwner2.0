import { useCallback, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import type MapView from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  MapSkeleton,
  MapUnavailable,
  ScreenContainer,
  TopBar,
  useToast,
} from '@/components';
import { useItemList } from '@/data/hooks';
import {
  DEFAULT_REGION,
  PINNED_LOCATION,
  buildingName,
  getSafeZone,
  listBuildings,
  listSafeZones,
} from '@/data/repository';
import { useMapFilters } from '@/hooks/useMapFilters';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMapReady } from '@/hooks/useMapReady';
import { useUserLocation } from '@/hooks/useUserLocation';
import { spacing, useTheme } from '@/theme';
import { filterMapItems, groupByBuilding, itemsWaitingAt, showSafeZones } from '@/utils/mapPins';
import { hasMapsKey } from '@/utils/mapsKey';
import { CampusMap } from './CampusMap';
import { ItemPreview } from './ItemPreview';
import { LocationNote } from './LocationNote';
import { MapFilterBar } from './MapFilterBar';
import { MapLegend } from './MapLegend';
import { PreviewSheet } from './PreviewSheet';
import { RecenterButton } from './RecenterButton';
import { SafeZonePreview } from './SafeZonePreview';

type Selection = { kind: 'building' | 'zone'; id: string } | null;

const RECENTER_DELTA = 0.003;

export function MapScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const keyOk = hasMapsKey();
  const { ready, failed, onMapReady } = useMapReady(keyOk);
  const { data: items } = useItemList();
  const f = useMapFilters();
  const loc = useUserLocation();
  const reduceMotion = useReducedMotion();
  const mapRef = useRef<MapView>(null);
  const [selection, setSelection] = useState<Selection>(null);
  const [noteDismissed, setNoteDismissed] = useState(false);

  const buildingIds = useMemo(() => listBuildings().map((b) => b.id), []);
  const visible = useMemo(() => filterMapItems(items ?? [], f.filter), [items, f.filter]);
  const groups = useMemo(() => groupByBuilding(visible, buildingIds), [visible, buildingIds]);
  const zones = showSafeZones(f.filter) ? listSafeZones() : [];

  const close = useCallback(() => setSelection(null), []);
  const pickBuilding = useCallback((id: string) => setSelection({ kind: 'building', id }), []);
  const pickZone = useCallback((id: string) => setSelection({ kind: 'zone', id }), []);

  const recenter = async () => {
    let granted = loc.status === 'granted';
    if (loc.status === 'unknown') granted = await loc.request();
    const pos = granted ? await loc.getPosition() : null;
    mapRef.current?.animateToRegion(
      pos
        ? { ...pos, latitudeDelta: RECENTER_DELTA, longitudeDelta: RECENTER_DELTA }
        : DEFAULT_REGION,
      reduceMotion ? 0 : 400,
    );
    if (!pos && granted) toast.show("Couldn't find your location");
  };

  if (!keyOk || failed) {
    return (
      <ScreenContainer scroll header={<TopBar title="Map" />}>
        <MapUnavailable />
      </ScreenContainer>
    );
  }

  const group =
    selection?.kind === 'building' ? groups.find((g) => g.id === selection.id) : undefined;
  const zone = selection?.kind === 'zone' ? getSafeZone(selection.id) : undefined;
  const zoneShown = zone && zones.some((z) => z.id === zone.id);
  const sheetOpen = !!group || !!zoneShown;

  let sheetBody = null;
  if (group) {
    sheetBody = (
      <>
        {group.items.length > 1 ? (
          <AppText variant="title">
            {`${group.buildingId ? buildingName(group.buildingId) : PINNED_LOCATION} · ${group.items.length} items`}
          </AppText>
        ) : null}
        {group.items.map((i) => (
          <ItemPreview key={i.id} item={i} />
        ))}
      </>
    );
  } else if (zone && zoneShown) {
    sheetBody = (
      <SafeZonePreview zone={zone} waiting={itemsWaitingAt(items ?? [], zone.id).length} />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <CampusMap
        mapRef={mapRef}
        groups={groups}
        zones={zones}
        selectedBuildingId={selection?.kind === 'building' ? selection.id : undefined}
        selectedZoneId={selection?.kind === 'zone' ? selection.id : undefined}
        showsUserLocation={loc.status === 'granted'}
        onMapReady={onMapReady}
        onMapPress={close}
        onBuildingPress={pickBuilding}
        onZonePress={pickZone}
      />
      {ready ? null : <MapSkeleton />}
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          top: insets.top + spacing.sm,
          left: 0,
          right: 0,
          gap: spacing.sm,
        }}
      >
        <MapFilterBar
          status={f.status}
          category={f.category}
          onStatus={(s) => {
            close();
            f.setStatus(s);
          }}
          onCategory={(c) => {
            close();
            f.toggleCategory(c);
          }}
        />
        {noteDismissed || loc.status === 'granted' ? null : (
          <LocationNote
            status={loc.status}
            onTurnOn={loc.request}
            onDismiss={() => setNoteDismissed(true)}
          />
        )}
      </View>
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          left: spacing.screenX,
          right: spacing.screenX,
          bottom: spacing.screenX,
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
        }}
      >
        <MapLegend />
        <RecenterButton onPress={recenter} />
      </View>
      <PreviewSheet open={sheetOpen} onClose={close}>
        {sheetBody}
      </PreviewSheet>
    </View>
  );
}
