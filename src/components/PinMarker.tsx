import { View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

export type PinKind = 'found' | 'lost' | 'safezone';

export interface PinMarkerProps {
  kind: PinKind;
  /** Number of items grouped at this building (badge shown when > 1). */
  count?: number;
  highlighted?: boolean;
}

const SIZE = 34;

/** Shapes differ so pins read in grayscale: filled teardrop + check, hollow ring, shield. */
export function PinMarker({ kind, count, highlighted }: PinMarkerProps) {
  const { colors } = useTheme();
  const { brand } = colors;
  const scale = highlighted ? 1.25 : 1;

  let body;
  if (kind === 'found') {
    body = (
      <View
        style={{
          width: SIZE,
          height: SIZE,
          borderRadius: SIZE / 2,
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
          <Icon name="check" size={16} color={colors.white} />
        </View>
      </View>
    );
  } else if (kind === 'lost') {
    body = (
      <View
        style={{
          width: SIZE,
          height: SIZE,
          borderRadius: SIZE / 2,
          borderWidth: 5,
          borderColor: brand.lost,
          backgroundColor: colors.surface,
        }}
      />
    );
  } else {
    body = (
      <View
        style={{
          width: SIZE,
          height: SIZE,
          borderRadius: SIZE / 2,
          backgroundColor: brand.safeZone,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: highlighted ? 3 : 2,
          borderColor: colors.white,
        }}
      >
        <Icon name="shield" size={18} color={colors.white} />
      </View>
    );
  }

  return (
    <View
      accessible
      accessibilityLabel={`${kind === 'safezone' ? 'Safe Zone' : kind} pin${count && count > 1 ? `, ${count} items` : ''}`}
      style={{ transform: [{ scale }], padding: 6 }}
    >
      {body}
      {count && count > 1 ? (
        <View
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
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
