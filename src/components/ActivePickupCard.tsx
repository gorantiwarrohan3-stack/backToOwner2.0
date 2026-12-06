import { View } from 'react-native';
import { PICKUP_PASSED_COPY } from '@/utils/pickup';
import { radius, sizes, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { Icon } from './Icon';

export interface ActivePickupCardProps {
  deskName: string;
  timeLabel: string;
  passed: boolean;
  onShowCode: () => void;
}

/** Home card while a pickup is set. The code itself stays on T2-6. */
export function ActivePickupCard({
  deskName,
  timeLabel,
  passed,
  onShowCode,
}: ActivePickupCardProps) {
  const { colors } = useTheme();
  const title = `Pickup at ${deskName} · ${timeLabel}`;
  return (
    <Card
      dashedColor={colors.brand.safeZone}
      tint={colors.tints.safeZone}
      style={{ gap: spacing.md }}
    >
      <View
        accessible
        accessibilityLabel={passed ? `${title}. ${PICKUP_PASSED_COPY}` : title}
        style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}
      >
        <View
          style={{
            width: sizes.touch - spacing.sm,
            height: sizes.touch - spacing.sm,
            borderRadius: radius.thumb,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="shield" size={22} color={colors.brand.safeZone} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="heading" color={colors.brand.safeZone}>
            {title}
          </AppText>
          {passed ? (
            <AppText variant="caption" muted>
              {PICKUP_PASSED_COPY}
            </AppText>
          ) : null}
        </View>
      </View>
      <Button
        label="Show code"
        variant="safezone"
        accessibilityLabel={`Show code for pickup at ${deskName}`}
        onPress={onShowCode}
      />
    </Card>
  );
}
