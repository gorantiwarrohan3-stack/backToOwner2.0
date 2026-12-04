import { View } from 'react-native';
import { radius, sizes, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

/** Dashed amber box, e.g. "AI matches can be wrong...". */
export function WarnBox({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="alert"
      style={{
        flexDirection: 'row',
        gap: spacing.sm,
        padding: spacing.md,
        borderRadius: radius.card,
        borderWidth: sizes.dashedBorder,
        borderStyle: 'dashed',
        borderColor: colors.brand.lost,
        backgroundColor: colors.tints.warning,
      }}
    >
      <Icon name="alert-triangle" size={16} color={colors.brand.lostText} />
      <AppText variant="body" style={{ flex: 1 }}>
        {children}
      </AppText>
    </View>
  );
}
