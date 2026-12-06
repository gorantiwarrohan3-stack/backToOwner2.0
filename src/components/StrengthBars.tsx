import { View } from 'react-native';
import type { Strength } from '@/types';
import { radius, spacing, useTheme } from '@/theme';
import { STRENGTH_LABEL, TOTAL_BARS, strengthBars } from '@/utils/strength';
import { AppText } from './AppText';

export { STRENGTH_LABEL };

export interface StrengthBarsProps {
  strength: Strength;
  /** Hide the "Strong match" pill and show only the segments (used in How matching works). */
  barsOnly?: boolean;
}

function Segments({ on }: { on: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {Array.from({ length: TOTAL_BARS }, (_, i) => (
        <View
          key={i}
          style={{
            width: 18,
            height: 8,
            borderRadius: 3,
            backgroundColor: i < on ? colors.brand.found : colors.border,
          }}
        />
      ))}
    </View>
  );
}

/** Pill label plus 4 segment bars. Never a numeric percentage. */
export function StrengthBars({ strength, barsOnly }: StrengthBarsProps) {
  const { colors } = useTheme();
  const on = strengthBars(strength);
  if (barsOnly) {
    return (
      <View
        accessible
        accessibilityLabel={`${STRENGTH_LABEL[strength]}, ${on} of ${TOTAL_BARS} bars`}
      >
        <Segments on={on} />
      </View>
    );
  }
  return (
    <View
      accessible
      accessibilityLabel={`${STRENGTH_LABEL[strength]} match, ${on} of ${TOTAL_BARS} bars`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
    >
      <View
        style={{
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.xs,
          borderRadius: radius.pill,
          backgroundColor: colors.tints.found,
        }}
      >
        <AppText variant="heading" color={colors.brand.found}>
          {`${STRENGTH_LABEL[strength]} match`}
        </AppText>
      </View>
      <Segments on={on} />
    </View>
  );
}
