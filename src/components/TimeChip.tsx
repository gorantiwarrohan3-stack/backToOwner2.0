import { Pressable, View } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';

export interface TimeChipProps {
  label: string;
  selected?: boolean;
  /** Greyed out with a "Closed then" hint. */
  closed?: boolean;
  onPress?: () => void;
}

export function TimeChip({ label, selected, closed, onPress }: TimeChipProps) {
  const { colors } = useTheme();
  const tone = colors.brand.safeZone;
  return (
    <Pressable
      onPress={onPress}
      disabled={closed}
      accessibilityRole="button"
      accessibilityLabel={closed ? `${label}, closed then` : label}
      accessibilityState={{ selected: !!selected, disabled: !!closed }}
      hitSlop={{ top: 6, bottom: 6 }}
      style={{
        minHeight: 40,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.pill,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? tone : colors.border,
        backgroundColor: selected ? colors.tints.safeZone : colors.surface,
        justifyContent: 'center',
        opacity: closed ? 0.5 : 1,
      }}
    >
      <View style={{ alignItems: 'center' }}>
        <AppText variant="body" color={selected ? tone : colors.text}>
          {label}
        </AppText>
        {closed ? (
          <AppText variant="caption" muted>
            Closed then
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}
