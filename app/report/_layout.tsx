import { Stack } from 'expo-router';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/theme';

/** Found and lost flows: ordinary card screens that slide in, never modals. */
export default function ReportLayout() {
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
