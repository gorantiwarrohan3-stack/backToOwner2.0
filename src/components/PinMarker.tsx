import { View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

/** `building` is the neutral campus pin used by the T1-4 mini map. */
export type PinKind = 'found' | 'lost' | 'safezone' | 'building' | 'drop';

export interface PinMarkerProps {
  kind: PinKind;
  /** Number of items grouped at this building (badge shown when > 1). */
  count?: number;
  highlighted?: boolean;
  /** Pin diameter in dp. */
  size?: number;
  /** Spoken name, e.g. the building. Never coordinates. */
  label?: string;
}

/** Width of the ink outline around the lost pin's ring. */
const HALO = 2;

const KIND_NAME: Record<PinKind, string> = {
  found: 'Found',
  lost: 'Lost',
  safezone: 'Safe Zone',
  building: 'Building',
  drop: 'Dropped',
};

/** Spoken name of a pin: place, kind and how many items are grouped there. Never coordinates. */
export function pinLabel(kind: PinKind, label?: string, count?: number): string {
  return `${label ? `${label}, ` : ''}${KIND_NAME[kind]} pin${count && count > 1 ? `, ${count} items` : ''}`;
}

/** Shapes differ so pins read in grayscale: filled teardrop + check, hollow ring, shield. */
export function PinMarker({ kind, count, highlighted, size = 34, label }: PinMarkerProps) {
  const { colors } = useTheme();
  const { brand } = colors;
  const scale = highlighted ? 1.25 : 1;
  const circle = { width: size, height: size, borderRadius: size / 2 } as const;

  let body;
  if (kind === 'found') {
    body = (
      <View
        style={{
          ...circle,
          borderBottomRightRadius: 0,
          backgroundColor: brand.found,
          transform: [{ rotate: '45deg' }],
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 2,
          borderColor: colors.white,
        }}
      >
        <View style={{ transform: [{ rotate: '-45deg' }] }}>
          <Icon name="check" size={size * 0.47} color={colors.white} />
        </View>
      </View>
    );
  } else if (kind === 'lost') {
    // Amber alone is only about 1.8:1 on the light map, so an ink halo wraps the ring (3:1 or more).
    body = (
      <View
        style={{
          width: size + HALO * 2,
          height: size + HALO * 2,
          borderRadius: size / 2 + HALO,
          borderWidth: HALO,
          borderColor: colors.ink,
        }}
      >
        <View
          style={{
            ...circle,
            borderWidth: Math.max(3, size * 0.15),
            borderColor: brand.lost,
            backgroundColor: colors.surface,
          }}
        />
      </View>
    );
  } else if (kind === 'safezone') {
    body = (
      <View
        style={{
          ...circle,
          backgroundColor: brand.safeZone,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: highlighted ? 3 : 2,
          borderColor: colors.white,
        }}
      >
        <Icon name="shield" size={size * 0.53} color={colors.white} />
      </View>
    );
  } else if (kind === 'drop') {
    body = (
      <View
        style={{
          ...circle,
          borderBottomLeftRadius: 0,
          backgroundColor: brand.crimson,
          transform: [{ rotate: '-45deg' }],
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 2,
          borderColor: colors.white,
        }}
      >
        <View style={{ transform: [{ rotate: '45deg' }] }}>
          <Icon name="flag" size={size * 0.47} color={colors.onBrand} />
        </View>
      </View>
    );
  } else {
    body = (
      <View
        style={{
          ...circle,
          backgroundColor: highlighted ? brand.crimson : colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: highlighted ? 3 : 2,
          borderColor: highlighted ? colors.white : colors.chipOffBorder,
        }}
      >
        <Icon name="map-pin" size={size * 0.5} color={highlighted ? colors.onBrand : colors.text} />
      </View>
    );
  }

  const name = label ?? KIND_NAME[kind];
  return (
    <View
      accessible
      accessibilityLabel={pinLabel(kind, label, count)}
      style={{ transform: [{ scale }], padding: 10 }}
      testID={`pin-${kind}-${name}`}
    >
      {body}
      {count && count > 1 ? (
        <View
          style={{
            position: 'absolute',
            top: 4,
            right: 4,
            minWidth: 18,
            height: 18,
            borderRadius: 9,
            paddingHorizontal: 4,
            backgroundColor: colors.ink,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AppText variant="caption" color={colors.white} style={{ fontSize: 11, lineHeight: 14 }}>
            {String(count)}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}
