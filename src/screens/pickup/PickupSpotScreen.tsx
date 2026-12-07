import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';
import type MapView from 'react-native-maps';
import {
  AppText,
  Button,
  EmptyState,
  HomeButton,
  Icon,
  MapSkeleton,
  MapUnavailable,
  RadioRow,
  ScreenContainer,
  TimeChip,
  TopBar,
  useToast,
} from '@/components';
import { useMatchDetail } from '@/data/hooks';
import { getSafeZone, listSafeZones, repository, safeZoneWalkMinutes } from '@/data/repository';
import { hrefFor } from '@/hooks/useAppNavigation';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMapReady } from '@/hooks/useMapReady';
import { useUserLocation } from '@/hooks/useUserLocation';
import { useMatchId } from '@/screens/match/MatchScaffold';
import { radius, sizes, spacing, useTheme } from '@/theme';
import type { Coords } from '@/utils/geo';
import { hasMapsKey } from '@/utils/mapsKey';
import {
  buildTimeChips,
  defaultChip,
  firstOpenChip,
  formatPickupTime,
  isClosedAt,
  type TimeChipSpec,
} from '@/utils/pickup';
import { LocationNote } from '@/screens/map/LocationNote';
import { PickupMap } from './PickupMap';

/** What the WHEN row has selected: one of the generated chips, or a time from the picker. */
type TimeChoice = { kind: 'chip'; id: TimeChipSpec['id'] } | { kind: 'custom'; at: Date } | null;

const ZONE_DELTA = 0.004;
const FIT_PADDING = { top: 48, right: 48, bottom: 48, left: 48 };

/**
 * T2-5. The match's `pickup` is the only saved truth. This screen holds an uncommitted choice
 * and writes it with "Confirm pickup".
 */
export function PickupSpotScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const id = useMatchId();
  const { data: detail, loading } = useMatchDetail(id);
  // Up to the design height, but never more than a third of a short (landscape) window.
  const { height: windowHeight } = useWindowDimensions();
  const mapHeight = Math.min(sizes.pickupMap, Math.max(sizes.pickupMapMin, windowHeight / 3));
  const keyOk = hasMapsKey();
  const { ready, failed, onMapReady } = useMapReady(keyOk);
  const loc = useUserLocation();
  const reduceMotion = useReducedMotion();
  const mapRef = useRef<MapView>(null);
  const zones = useMemo(() => listSafeZones(), []);
  const [now] = useState(() => new Date());
  const chips = useMemo(() => buildTimeChips(now), [now]);

  const [edits, setEdits] = useState<{ zoneId?: string; choice?: TimeChoice }>({});
  const [user, setUser] = useState<Coords | null>(null);
  const [noteDismissed, setNoteDismissed] = useState(false);
  const [showIosPicker, setShowIosPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const match = detail?.match;
  const itemZoneId = detail?.found?.safeZoneId;

  // Start from the saved pickup (Change time) or the desk holding the item.
  const initial = useMemo(() => {
    if (!match) return undefined;
    const startZone = getSafeZone(match.pickup?.safeZoneId) ?? getSafeZone(itemZoneId) ?? zones[0];
    let start: TimeChoice;
    if (match.pickup) {
      const saved = new Date(match.pickup.timeISO);
      const same = chips.find(
        (c) => c.id !== 'now' && saved.getMinutes() === 0 && c.at.getHours() === saved.getHours(),
      );
      start = same ? { kind: 'chip', id: same.id } : { kind: 'custom', at: saved };
    } else {
      const first = firstOpenChip([defaultChip(chips), ...chips], startZone);
      start = first ? { kind: 'chip', id: first.id } : null;
    }
    return { zoneId: startZone.id, choice: start };
  }, [match, itemZoneId, zones, chips]);

  const zoneId = edits.zoneId ?? initial?.zoneId;
  const choice: TimeChoice = 'choice' in edits ? (edits.choice ?? null) : (initial?.choice ?? null);

  // The user's position, only when permission is already granted. Never shown, only used.
  const { status: locStatus, getPosition } = loc;
  useEffect(() => {
    if (locStatus !== 'granted') return;
    let alive = true;
    getPosition().then((p) => alive && p && setUser(p));
    return () => {
      alive = false;
    };
  }, [locStatus, getPosition]);

  const zone = getSafeZone(zoneId);
  const zoneRef = useRef(zone);
  useEffect(() => {
    zoneRef.current = zone;
  });

  // fitToCoordinates on mount (map ready) and again when the first position arrives.
  useEffect(() => {
    const z = zoneRef.current;
    if (!ready || !z) return;
    const points: Coords[] = user ? [user, z] : [z];
    mapRef.current?.fitToCoordinates(points, {
      edgePadding: FIT_PADDING,
      animated: !reduceMotion,
    });
  }, [ready, user, reduceMotion]);

  const chosenAt = (): Date | undefined => {
    if (!choice) return undefined;
    if (choice.kind === 'custom') return choice.at;
    const chip = chips.find((c) => c.id === choice.id);
    return chip?.id === 'now' ? new Date() : chip?.at;
  };

  const selectZone = (nextId: string) => {
    const next = getSafeZone(nextId);
    if (!next) return;
    mapRef.current?.animateToRegion(
      {
        latitude: next.latitude,
        longitude: next.longitude,
        latitudeDelta: ZONE_DELTA,
        longitudeDelta: ZONE_DELTA,
      },
      reduceMotion ? 0 : 400,
    );
    // Switching desks re-checks the time: keep it if still open, else the first open chip.
    const at = chosenAt();
    let nextChoice: TimeChoice = choice;
    if (!at || isClosedAt(next, at)) {
      const open = firstOpenChip(chips, next);
      nextChoice = open ? { kind: 'chip', id: open.id } : null;
    }
    setEdits((e) => ({ ...e, zoneId: next.id, choice: nextChoice }));
  };

  const pickTime = () => {
    const apply = (picked: Date) => {
      const at = new Date();
      at.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
      if (at.getTime() < Date.now() - 60_000) {
        toast.show('That time has passed. Pick a later time.');
        return;
      }
      if (zone && isClosedAt(zone, at)) {
        toast.show('Closed then');
        return;
      }
      setEdits((e) => ({ ...e, choice: { kind: 'custom', at } }));
    };
    const start = choice?.kind === 'custom' ? choice.at : new Date();
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: start,
        mode: 'time',
        is24Hour: false,
        onChange: (event, date) => {
          if (event.type === 'set' && date) apply(date);
        },
      });
    } else {
      setShowIosPicker((v) => !v);
    }
  };

  const confirm = async () => {
    const at = chosenAt();
    if (!id || !match || !zone || !at || saving) return;
    setSaving(true);
    try {
      await repository.setPickup(id, zone.id, at.toISOString());
      // Always end on T2-6, however T2-5 was opened. dismissTo pops back to an existing T2-6
      // (Change time) or, when there is none yet, replaces this screen with it. The stack is
      // therefore chat -> T2-6 in every case, with no duplicates.
      const href = hrefFor('matchPickupSet', id);
      if (href) router.dismissTo(href as never);
    } catch {
      toast.show("Couldn't set the pickup. Try again.");
      setSaving(false);
    }
  };

  if (!loading && !match) {
    return (
      <ScreenContainer>
        <TopBar
          title="Pickup spot"
          leftIcon="arrow-left"
          onLeftPress={() => router.back()}
          right={<HomeButton />}
        />
        <EmptyState message="Nothing to show right now." />
      </ScreenContainer>
    );
  }

  const customLabel = choice?.kind === 'custom' ? formatPickupTime(choice.at) : 'Pick…';
  const canConfirm = !!zone && !!choice && !saving;

  return (
    <ScreenContainer
      scroll
      header={
        <TopBar
          title="Pickup spot"
          leftIcon="arrow-left"
          onLeftPress={() => router.back()}
          right={<HomeButton />}
        />
      }
      footer={
        <Button
          label="Confirm pickup"
          variant="safezone"
          disabled={!canConfirm}
          loading={saving}
          onPress={confirm}
        />
      }
    >
      <View
        style={{
          height: mapHeight,
          borderRadius: radius.card,
          overflow: 'hidden',
          backgroundColor: colors.surfaceMuted,
          marginBottom: spacing.sm,
        }}
      >
        {keyOk && !failed && zoneId ? (
          <>
            <PickupMap
              mapRef={mapRef}
              zones={zones}
              selectedZoneId={zoneId}
              showsUserLocation={loc.status === 'granted'}
              onMapReady={onMapReady}
              onZonePress={selectZone}
            />
            {ready ? null : <MapSkeleton />}
          </>
        ) : (
          <MapUnavailable bare />
        )}
      </View>
      {noteDismissed || loc.status === 'granted' ? null : (
        <LocationNote
          status={loc.status}
          onTurnOn={loc.request}
          onDismiss={() => setNoteDismissed(true)}
        />
      )}

      <View style={{ gap: spacing.sm }}>
        <AppText variant="label" muted accessibilityRole="header">
          Where
        </AppText>
        <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
          {zones.map((z) => (
            <RadioRow
              key={z.id}
              label={z.id === itemZoneId ? `${z.name} · item is here` : z.name}
              sub={`${z.hours} · ${safeZoneWalkMinutes(z, user)} min walk`}
              selected={z.id === zoneId}
              accent={colors.safeZoneText}
              trailing={<Icon name="shield" size={18} color={colors.safeZoneText} />}
              onPress={() => selectZone(z.id)}
            />
          ))}
        </View>

        <AppText variant="label" muted accessibilityRole="header" style={{ marginTop: spacing.sm }}>
          When
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {chips.map((c) => (
            <TimeChip
              key={c.id}
              label={c.label}
              selected={choice?.kind === 'chip' && choice.id === c.id}
              closed={!!zone && isClosedAt(zone, c.at)}
              onPress={() => setEdits((e) => ({ ...e, choice: { kind: 'chip', id: c.id } }))}
            />
          ))}
          <TimeChip label={customLabel} selected={choice?.kind === 'custom'} onPress={pickTime} />
        </View>
        {showIosPicker && Platform.OS === 'ios' ? (
          <DateTimePicker
            value={choice?.kind === 'custom' ? choice.at : new Date()}
            mode="time"
            display="spinner"
            onChange={(_, date) => {
              if (!date) return;
              const at = new Date();
              at.setHours(date.getHours(), date.getMinutes(), 0, 0);
              if (zone && isClosedAt(zone, at)) toast.show('Closed then');
              else setEdits((e) => ({ ...e, choice: { kind: 'custom', at } }));
            }}
          />
        ) : null}
      </View>
    </ScreenContainer>
  );
}
