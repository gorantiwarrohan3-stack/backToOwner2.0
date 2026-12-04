import { View } from 'react-native';
import { spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

/** Amber-tinted "chat stays in the app" bar. */
export function LockBar({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingHorizontal: spacing.screenX,
        paddingVertical: spacing.sm,
        backgroundColor: colors.tints.lost,
      }}
    >
      <Icon name="lock" size={14} color={colors.brand.lostText} />
      <AppText variant="caption" color={colors.brand.lostText} style={{ flex: 1 }}>
        {children}
      </AppText>
    </View>
  );
}
