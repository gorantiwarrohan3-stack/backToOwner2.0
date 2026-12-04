import { Pressable } from 'react-native';
import { radius, sizes, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';

export type ChipVariant = 'filter' | 'reason' | 'ai';

export interface ChipProps {
  label: string;
  variant?: ChipVariant;
  /** Selected / toggled on. */
  selected?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
}

export function Chip({
  label,
  variant = 'filter',
  selected,
  onPress,
  accessibilityLabel,
}: ChipProps) {
  const { colors } = useTheme();
  const { brand } = colors;

  let borderColor = colors.border;
  let borderStyle: 'solid' | 'dashed' = 'solid';
  let borderWidth = 1;
  let background = colors.surface;
  let textColor = colors.text;
  let opacity = 1;
  let strike = false;
  let text = label;

  if (variant === 'ai') {
    // AI-made tags: always dashed violet with a sparkle. Off = faded, struck, solid grey.
    text = selected ? `✦ ${label} ✓` : `✦ ${label}`;
    if (selected) {
      borderColor = brand.aiViolet;
      borderStyle = 'dashed';
      borderWidth = sizes.dashedBorder;
      textColor = brand.aiViolet;
    } else {
      borderColor = colors.chipOffBorder;
      opacity = 0.4;
      strike = true;
      textColor = colors.textMuted;
    }
  } else if (selected) {
    background = variant === 'filter' ? brand.crimson : colors.tints.crimson;
    borderColor = brand.crimson;
    textColor = variant === 'filter' ? colors.onBrand : colors.text;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected: !!selected }}
      hitSlop={{ top: 6, bottom: 6 }}
      style={{
        minHeight: 36,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs + 2,
        borderRadius: radius.pill,
        borderWidth,
        borderStyle,
        borderColor,
        backgroundColor: background,
        justifyContent: 'center',
        alignSelf: 'flex-start',
        opacity,
      }}
    >
      <AppText
        variant="body"
        color={textColor}
        style={{ textDecorationLine: strike ? 'line-through' : 'none' }}
      >
        {text}
      </AppText>
    </Pressable>
  );
}
