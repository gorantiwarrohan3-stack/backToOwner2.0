import { Switch as RNSwitch, View } from 'react-native';
import { spacing, useTheme } from '@/theme';
import { AppText } from './AppText';

export interface SwitchProps {
  label: string;
  hint?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

export function Switch({ label, hint, value, onValueChange }: SwitchProps) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 }}>
      <View style={{ flex: 1 }}>
        <AppText variant="heading">{label}</AppText>
        {hint ? (
          <AppText variant="caption" muted>
            {hint}
          </AppText>
        ) : null}
      </View>
      <RNSwitch
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={label}
        trackColor={{ false: colors.border, true: colors.brand.found }}
        thumbColor={colors.white}
      />
    </View>
  );
}
