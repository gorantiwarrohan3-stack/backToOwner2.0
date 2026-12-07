import { View } from 'react-native';
import { AppText, Card, Icon } from '@/components';
import { getSafeZone } from '@/data/repository';
import { spacing, useTheme } from '@/theme';
import type { Item } from '@/types';

/** "Where is it now": with the finder, at a Safe Zone desk (shield), or left in place. */
export function ItemCustodySection({ item }: { item: Item }) {
  const { colors } = useTheme();
  const zone = item.custody === 'safe_zone' ? getSafeZone(item.safeZoneId) : undefined;
  return (
    <Card style={{ gap: spacing.xs }}>
      <AppText variant="label" muted accessibilityRole="header">
        Where is it now
      </AppText>
      {zone ? (
        <View
          accessible
          accessibilityLabel={`Handed to ${zone.name}. Safe Zone, owner picks up there.`}
          style={{ gap: spacing.xs }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Icon name="shield" size={18} color={colors.safeZoneText} />
            <AppText variant="heading" color={colors.safeZoneText} style={{ flex: 1 }}>
              {`Handed to ${zone.name}`}
            </AppText>
          </View>
          <AppText variant="caption" muted>
            Safe Zone — owner picks up there
          </AppText>
        </View>
      ) : (
        <AppText variant="heading">
          {item.custody === 'left_in_place' ? 'Left where it was found' : 'With the finder'}
        </AppText>
      )}
    </Card>
  );
}
