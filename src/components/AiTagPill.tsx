import { View } from 'react-native';
import { radius, sizes, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';

/** Small read-only "✦ tag" pill (dashed violet). Always distinct from the user's own words. */
export function AiTagPill({ label }: { label: string }) {
  const { colors } = useTheme();
  const violet = colors.brand.aiViolet;
  return (
    <View
      accessible
      accessibilityLabel={`${label}, AI suggestion`}
      style={{
        paddingHorizontal: spacing.sm + 1,
        paddingVertical: spacing.xs,
        borderRadius: radius.pill,
        borderWidth: sizes.dashedBorder,
        borderStyle: 'dashed',
        borderColor: violet,
        backgroundColor: colors.surface,
      }}
    >
      <AppText variant="caption" color={violet}>
        {`✦ ${label}`}
      </AppText>
    </View>
  );
}
