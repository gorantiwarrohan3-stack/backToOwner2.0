import { Pressable, View } from 'react-native';
import { sizes, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface ListRowProps {
  label: string;
  /** Muted text under the label. */
  hint?: string;
  icon?: IconName;
  onPress: () => void;
  accessibilityLabel?: string;
}

/** Plain tappable list row with a chevron (Menu, Profile, Demo tools). 48 dp minimum. */
export function ListRow({ label, hint, icon, onPress, accessibilityLabel }: ListRowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: sizes.touch,
        paddingVertical: spacing.sm,
        backgroundColor: pressed ? colors.surfaceMuted : 'transparent',
      })}
    >
      {icon ? <Icon name={icon} size={20} color={colors.text} /> : null}
      <View style={{ flex: 1 }}>
        <AppText variant="heading">{label}</AppText>
        {hint ? (
          <AppText variant="caption" muted>
            {hint}
          </AppText>
        ) : null}
      </View>
      <Icon name="chevron-right" size={20} color={colors.textMuted} />
    </Pressable>
  );
}
