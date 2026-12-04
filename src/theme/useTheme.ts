import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useSettings } from '@/store/useSettings';
import { buildColors, type ThemeColors, type ThemeMode } from './colors';

export interface Theme {
  colors: ThemeColors;
  mode: ThemeMode;
  isDark: boolean;
}

export function useTheme(): Theme {
  const mode = useSettings((s) => s.themeMode);
  const system = useColorScheme();
  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const colors = useMemo(() => buildColors(isDark), [isDark]);
  return { colors, mode, isDark };
}
