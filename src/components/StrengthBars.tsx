import { View } from 'react-native';
import type { Strength } from '@/types';
import { radius, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';

export const STRENGTH_LABEL: Record<Strength, string> = {
  very_strong: 'Very strong',
  strong: 'Strong',
  possible: 'Possible',
};

const BARS_ON: Record<Strength, number> = { very_strong: 4, strong: 3, possible: 2 };

/** Pill label plus 4 segment bars. Never a numeric percentage. */
export function StrengthBars({ strength }: { strength: Strength }) {
  const { colors } = useTheme();
  const on = BARS_ON[strength];
  return (
    <View
      accessible
      accessibilityLabel={`${STRENGTH_LABEL[strength]} match, ${on} of 4 bars`}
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
      <View style={{ flexDirection: 'row', gap: 3 }}>
        {[0, 1, 2, 3].map((i) => (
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
    </View>
  );
}
