import type { Theme } from 'expo-router';
import { fonts } from './typography';
import type { ThemeColors } from './colors';

/** React Navigation theme derived from our palette so headers, tab bar and transitions match. */
export function buildNavigationTheme(colors: ThemeColors, isDark: boolean): Theme {
  return {
    dark: isDark,
    colors: {
      primary: colors.brand.crimson,
      background: colors.bg,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.brand.crimson,
    },
    fonts: {
      regular: { fontFamily: fonts.regular, fontWeight: '400' },
      medium: { fontFamily: fonts.medium, fontWeight: '500' },
      bold: { fontFamily: fonts.bold, fontWeight: '700' },
      heavy: { fontFamily: fonts.extrabold, fontWeight: '800' },
    },
  };
}
