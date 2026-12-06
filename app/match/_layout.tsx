import { Stack } from 'expo-router';
import { useTheme } from '@/theme';

/** Match flow: ordinary card screens that hide the tab bar. */
export default function MatchLayout() {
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
