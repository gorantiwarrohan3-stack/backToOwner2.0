import { router } from 'expo-router';
import { AppText, Button, Card, ScreenContainer, SegmentedControl, TopBar } from '@/components';
import { useSettings } from '@/store/useSettings';
import type { ThemeMode } from '@/theme';

const MODES: { value: ThemeMode; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

export default function ProfileScreen() {
  const themeMode = useSettings((s) => s.themeMode);
  const setThemeMode = useSettings((s) => s.setThemeMode);
  return (
    <ScreenContainer scroll>
      <TopBar title="Profile" />
      <Card>
        <AppText variant="label" muted>
          Appearance
        </AppText>
        <SegmentedControl options={MODES} value={themeMode} onChange={setThemeMode} />
        <AppText variant="caption" muted>
          Full Profile arrives in Phase 5.
        </AppText>
      </Card>
      <Button
        label="Component showcase (dev)"
        variant="outline"
        onPress={() => router.push('/dev-components')}
      />
    </ScreenContainer>
  );
}
