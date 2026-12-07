import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';

export interface RadioRowProps {
  label: string;
  sub?: string;
  selected: boolean;
  onPress: () => void;
  /** Optional trailing element, e.g. a shield icon. */
  trailing?: ReactNode;
  accent?: string;
  /** Extra content under the text, inside the row's border but outside the radio's touch target. */
  footer?: ReactNode;
}

export function RadioRow({
  label,
  sub,
  selected,
  onPress,
  trailing,
  accent,
  footer,
}: RadioRowProps) {
  const { colors } = useTheme();
  const tone = accent ?? colors.linkText;
  return (
    <View
      style={{
        borderRadius: radius.card,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? tone : colors.border,
        backgroundColor: colors.surface,
      }}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="radio"
        accessibilityLabel={sub ? `${label}. ${sub}` : label}
        accessibilityState={{ selected, checked: selected }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          minHeight: 48,
          padding: spacing.md,
          paddingBottom: footer ? spacing.xs : spacing.md,
        }}
      >
        <View
          style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            borderWidth: 2,
            borderColor: selected ? tone : colors.chipOffBorder,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {selected ? (
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: tone }} />
          ) : null}
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="heading">{label}</AppText>
          {sub ? (
            <AppText variant="caption" muted>
              {sub}
            </AppText>
          ) : null}
        </View>
        {trailing}
      </Pressable>
      {/* A sibling of the radio, not a child: a touchable inside another is unreachable by screen readers. */}
      {footer ? (
        <View
          style={{
            paddingLeft: spacing.md * 2 + 20,
            paddingRight: spacing.md,
            paddingBottom: spacing.xs,
          }}
        >
          {footer}
        </View>
      ) : null}
    </View>
  );
}
