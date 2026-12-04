import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, sizes, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'outline' | 'safezone' | 'found' | 'lost';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  /** Share the row with a sibling instead of stretching alone. */
  flex?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  loading,
  flex,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const { brand } = colors;
  const fills: Record<ButtonVariant, { bg: string; fg: string; pressed: string; border: string }> =
    {
      primary: {
        bg: brand.crimson,
        fg: colors.onBrand,
        pressed: brand.crimsonInk,
        border: brand.crimson,
      },
      safezone: {
        bg: brand.safeZone,
        fg: colors.onBrand,
        pressed: brand.safeZone,
        border: brand.safeZone,
      },
      found: { bg: brand.found, fg: colors.onBrand, pressed: brand.found, border: brand.found },
      lost: { bg: brand.lost, fg: colors.onLost, pressed: brand.lost, border: brand.lost },
      outline: {
        bg: colors.surface,
        fg: colors.text,
        pressed: colors.surfaceMuted,
        border: colors.border,
      },
    };
  const f = fills[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      style={({ pressed }) => [
        {
          minHeight: sizes.touch,
          paddingVertical: sizes.buttonVPad,
          paddingHorizontal: spacing.lg,
          borderRadius: radius.button,
          borderWidth: 1,
          borderColor: f.border,
          backgroundColor: pressed ? f.pressed : f.bg,
          opacity: disabled
            ? 0.45
            : pressed && variant !== 'primary' && variant !== 'outline'
              ? 0.85
              : 1,
          alignItems: 'center',
          justifyContent: 'center',
          flexGrow: flex ? 1 : undefined,
          flexBasis: flex ? 0 : undefined,
          alignSelf: flex ? undefined : 'stretch',
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        {loading ? <ActivityIndicator color={f.fg} /> : null}
        {!loading && icon ? <Icon name={icon} size={18} color={f.fg} /> : null}
        <AppText variant="heading" color={f.fg} style={{ textAlign: 'center', flexShrink: 1 }}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}
