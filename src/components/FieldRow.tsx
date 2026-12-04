import { Pressable } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface FieldRowProps {
  label: string;
  onPress: () => void;
  leadingIcon?: IconName;
  /** Small violet "✦ AI" tag after the value. */
  aiTag?: boolean;
  accessibilityLabel?: string;
}

/** Tappable select-style row (category, building). */
export function FieldRow({
  label,
  onPress,
  leadingIcon,
  aiTag,
  accessibilityLabel,
}: FieldRowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={{
        minHeight: 48,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingHorizontal: spacing.md,
        borderRadius: radius.button,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
      }}
    >
      {leadingIcon ? <Icon name={leadingIcon} size={18} color={colors.brand.crimson} /> : null}
      <AppText variant="heading" style={{ flex: 1 }}>
        {label}
      </AppText>
      {aiTag ? (
        <AppText variant="caption" color={colors.brand.aiViolet} weight="Inter_800ExtraBold">
          ✦ AI
        </AppText>
      ) : null}
      <Icon name="chevron-down" size={18} color={colors.textMuted} />
    </Pressable>
  );
}
