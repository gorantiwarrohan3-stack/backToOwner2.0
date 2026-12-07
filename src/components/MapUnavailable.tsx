import { ScrollView, View } from 'react-native';
import { listBuildings } from '@/data/repository';
import { cardShadow, radius, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Chip } from './Chip';
import { Icon } from './Icon';

export const MAP_UNAVAILABLE_COPY =
  'Map unavailable. Add a Google Maps API key to see the campus map.';

export interface MapUnavailableProps {
  /** `compact` is the T1-4 mini map slot: copy plus tappable building chips. */
  compact?: boolean;
  /** Just the notice card, for screens that list their own places (T2-5). */
  bare?: boolean;
  selectedBuildingId?: string;
  onSelectBuilding?: (id: string) => void;
}

/** Friendly stand-in for any map when the key is missing or the map fails to load. */
export function MapUnavailable({
  compact,
  bare,
  selectedBuildingId,
  onSelectBuilding,
}: MapUnavailableProps) {
  const { colors } = useTheme();
  const buildings = listBuildings();

  const card = (
    <View
      style={[
        {
          flexDirection: 'row',
          gap: spacing.md,
          alignItems: 'center',
          padding: spacing.lg,
          borderRadius: radius.card,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
        },
        cardShadow,
      ]}
    >
      <Icon name="map" size={24} color={colors.textMuted} />
      <AppText variant="body" style={{ flex: 1 }}>
        {MAP_UNAVAILABLE_COPY}
      </AppText>
    </View>
  );

  if (bare) return card;

  if (compact) {
    return (
      <View style={{ gap: spacing.sm }}>
        {card}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {buildings.map((b) => (
              <Chip
                key={b.id}
                label={b.name}
                selected={b.id === selectedBuildingId}
                onPress={() => onSelectBuilding?.(b.id)}
              />
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={{ gap: spacing.block }}>
      {card}
      <AppText variant="label" muted accessibilityRole="header">
        Campus buildings
      </AppText>
      {buildings.map((b) => (
        <View
          key={b.id}
          accessible
          accessibilityLabel={b.name}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            minHeight: 48,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <Icon name="map-pin" size={18} color={colors.textMuted} />
          <AppText variant="heading">{b.name}</AppText>
        </View>
      ))}
    </View>
  );
}
