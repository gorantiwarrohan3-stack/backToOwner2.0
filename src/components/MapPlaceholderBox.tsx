import { View } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

/** Stand-in for the T1-4 mini map. TODO(phase 3): replace with the Google map. */
export function MapPlaceholderBox() {
  const { colors } = useTheme();
  return (
    <View
      accessibilityLabel="Map placeholder"
      style={{
        height: 140,
        borderRadius: radius.card,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: colors.chipOffBorder,
        backgroundColor: colors.surfaceMuted,
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.xs,
      }}
    >
      <Icon name="map" size={24} color={colors.textMuted} />
      <AppText variant="caption" muted>
        Campus map goes here
      </AppText>
    </View>
  );
}
