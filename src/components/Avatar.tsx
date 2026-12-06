import { View } from 'react-native';
import { sizes, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

export interface AvatarProps {
  /** Letters to show. Without them, a neutral person placeholder is drawn. */
  initials?: string;
  size?: number;
}

/** Round avatar: initials, or a placeholder. Decorative; label the parent instead. */
export function Avatar({ initials, size = sizes.touch }: AvatarProps) {
  const { colors } = useTheme();
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: initials ? colors.brand.crimson : colors.surfaceMuted,
      }}
    >
      {initials ? (
        <AppText variant="heading" color={colors.onBrand}>
          {initials}
        </AppText>
      ) : (
        <Icon name="user" size={size * 0.46} color={colors.textMuted} />
      )}
    </View>
  );
}
