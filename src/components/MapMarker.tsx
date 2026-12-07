import { memo, useEffect, useState } from 'react';
import { Marker } from 'react-native-maps';
import { useTheme } from '@/theme';
import { PinMarker, pinLabel, type PinKind } from './PinMarker';

export interface MapMarkerProps {
  /** Passed back to `onPressId`; keeps the callback stable so memo works. */
  id: string;
  latitude: number;
  longitude: number;
  kind: PinKind;
  count?: number;
  highlighted?: boolean;
  size?: number;
  /** Spoken name only. */
  label: string;
  /** Which side of the coordinate the pin sits on, so stacked pins do not overlap. */
  side?: 'left' | 'center' | 'right';
  onPressId?: (id: string) => void;
}

const ANCHOR = {
  left: { x: 1, y: 0.5 },
  center: { x: 0.5, y: 0.5 },
  right: { x: 0, y: 0.5 },
} as const;

const SNAPSHOT_MS = 400;

/**
 * A custom-view marker. `tracksViewChanges` is on only until the view has been
 * drawn, then off for performance. It turns on again for one cycle whenever what the
 * pin looks like changes (count, highlight, theme).
 */
function MapMarkerBase({
  id,
  latitude,
  longitude,
  kind,
  count,
  highlighted,
  size,
  label,
  side = 'center',
  onPressId,
}: MapMarkerProps) {
  const { isDark } = useTheme();
  // Tracking stays on until the current look has been settled for SNAPSHOT_MS.
  const look = `${kind}|${count ?? 0}|${highlighted ? 1 : 0}|${size ?? 0}|${isDark ? 1 : 0}`;
  const [settledLook, setSettledLook] = useState<string | null>(null);
  const tracks = settledLook !== look;

  useEffect(() => {
    const t = setTimeout(() => setSettledLook(look), SNAPSHOT_MS);
    return () => clearTimeout(t);
  }, [look]);

  return (
    <Marker
      coordinate={{ latitude, longitude }}
      anchor={ANCHOR[side]}
      tracksViewChanges={tracks}
      onPress={() => onPressId?.(id)}
      accessibilityLabel={pinLabel(kind, label, count)}
    >
      <PinMarker kind={kind} count={count} highlighted={highlighted} size={size} label={label} />
    </Marker>
  );
}

export const MapMarker = memo(MapMarkerBase);
