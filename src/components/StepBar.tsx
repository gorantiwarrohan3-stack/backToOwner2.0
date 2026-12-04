import { View } from 'react-native';
import { radius, sizes, spacing, useTheme } from '@/theme';

export interface StepBarProps {
  total?: number;
  /** Number of filled segments. */
  done: number;
}

export function StepBar({ total = 3, done }: StepBarProps) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${done} of ${total}`}
      style={{ flexDirection: 'row', gap: spacing.xs }}
    >
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height: sizes.stepBarHeight,
            borderRadius: radius.pill,
            backgroundColor: i < done ? colors.brand.crimson : colors.border,
          }}
        />
      ))}
    </View>
  );
}
