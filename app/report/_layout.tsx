import { Stack } from 'expo-router';
import { useTheme } from '@/theme';

/** Found and lost flows: ordinary card screens that slide in, never modals. */
export default function ReportLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: 'card',
        contentStyle: { backgroundColor: colors.bg },
      }}
    />
  );
}
