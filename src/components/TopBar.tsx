import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { sizes, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface TopBarProps {
  title: string;
  /** Small text under/next to the title, e.g. "1 of 3". */
  subtitle?: string;
  /** Smaller title, e.g. the chat header. */
  compactTitle?: boolean;
  leftIcon?: IconName;
  leftLabel?: string;
  onLeftPress?: () => void;
  right?: ReactNode;
}

export function TopBar({
  title,
  subtitle,
  compactTitle,
  leftIcon,
  leftLabel = 'Back',
  onLeftPress,
  right,
}: TopBarProps) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: sizes.touch + spacing.sm,
        paddingHorizontal: spacing.sm,
        gap: spacing.xs,
      }}
    >
      <View style={{ width: sizes.touch, alignItems: 'center' }}>
        {leftIcon && onLeftPress ? (
          <Pressable
            onPress={onLeftPress}
            accessibilityRole="button"
            accessibilityLabel={leftLabel}
            hitSlop={8}
            style={{
              width: sizes.touch,
              height: sizes.touch,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name={leftIcon} size={22} color={colors.text} />
          </Pressable>
        ) : null}
      </View>
      <View style={{ flex: 1 }}>
        <AppText
          variant={compactTitle ? 'heading' : 'title'}
          accessibilityRole="header"
          numberOfLines={2}
        >
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" muted>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <View style={{ minWidth: sizes.touch, alignItems: 'center', justifyContent: 'center' }}>
        {right}
      </View>
    </View>
  );
}
