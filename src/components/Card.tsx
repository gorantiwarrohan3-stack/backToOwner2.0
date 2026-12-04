import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { cardShadow, radius, sizes, spacing, useTheme } from '@/theme';

export interface CardProps {
  children: ReactNode;
  /** Dashed border in the given color (e.g. AI violet, teal match banner). */
  dashedColor?: string;
  tint?: string;
  style?: StyleProp<ViewStyle>;
}

export function Card({ children, dashedColor, tint, style }: CardProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: tint ?? colors.surface,
          borderRadius: radius.card,
          borderWidth: dashedColor ? sizes.dashedBorder : 1,
          borderStyle: dashedColor ? 'dashed' : 'solid',
          borderColor: dashedColor ?? colors.border,
          padding: spacing.md,
          gap: spacing.sm,
        },
        dashedColor ? null : cardShadow,
        style,
      ]}
    >
      {children}
    </View>
  );
}
