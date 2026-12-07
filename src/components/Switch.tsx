import { Pressable, Switch as RNSwitch, View } from 'react-native';
import { sizes, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';

export interface SwitchProps {
  label: string;
  hint?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

/** The whole row is one switch: the label is part of the touch target and the screen-reader stop. */
export function Switch({ label, hint, value, onValueChange }: SwitchProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={hint ? `${label}. ${hint}` : label}
      accessibilityState={{ checked: value }}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: sizes.touch,
      }}
    >
      <View style={{ flex: 1 }}>
        <AppText variant="heading">{label}</AppText>
        {hint ? (
          <AppText variant="caption" muted>
            {hint}
          </AppText>
        ) : null}
      </View>
      {/* Visual only: the row above handles touch and screen readers. */}
      <View
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <RNSwitch
          value={value}
          trackColor={{ false: colors.chipOffBorder, true: colors.brand.found }}
          thumbColor={colors.white}
        />
      </View>
    </Pressable>
  );
}
