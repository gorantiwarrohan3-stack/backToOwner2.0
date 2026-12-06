import { Pressable } from 'react-native';
import { Icon } from '@/components';
import { cardShadow, sizes, useTheme } from '@/theme';

export function RecenterButton({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Recenter map on my location"
      style={[
        {
          width: sizes.touch,
          height: sizes.touch,
          borderRadius: sizes.touch / 2,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
        },
        cardShadow,
      ]}
    >
      <Icon name="crosshair" size={22} />
    </Pressable>
  );
}
