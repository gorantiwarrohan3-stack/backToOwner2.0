import { Stack } from 'expo-router';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/theme';

/** Match flow: ordinary card screens that hide the tab bar. */
export default function MatchLayout() {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: 'card',
        animation: reduceMotion ? 'none' : 'default',
        contentStyle: { backgroundColor: colors.bg },
      }}
    />
  );
}
