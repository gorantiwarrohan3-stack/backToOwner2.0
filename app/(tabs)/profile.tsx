import { router } from 'expo-router';
import {
  AppText,
  Button,
  Card,
  ScreenContainer,
  SegmentedControl,
  TopBar,
  useToast,
} from '@/components';
import { useMatchList } from '@/data/hooks';
import { repository } from '@/data/repository';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { useSettings } from '@/store/useSettings';
import type { ThemeMode } from '@/theme';
import { spacing } from '@/theme';

const MODES: { value: ThemeMode; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

export default function ProfileScreen() {
  const themeMode = useSettings((s) => s.themeMode);
  const setThemeMode = useSettings((s) => s.setThemeMode);
  const go = useAppNavigation();
  const toast = useToast();
  const { data: matches } = useMatchList();

  const openPossible = () => {
    const possible = matches?.find((m) => m.strength === 'possible');
    go('match', possible?.id);
  };

  const reset = async () => {
    await repository.resetDemo();
    toast.show('Demo data reset');
  };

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
      <Card style={{ gap: spacing.sm }}>
        <AppText variant="label" muted>
          Test tools (temporary, replaced by Demo tools in Phase 5)
        </AppText>
        <Button label="Simulate match alert" variant="outline" onPress={() => go('matchAlert')} />
        <Button label="Open Possible match (test)" variant="outline" onPress={openPossible} />
        <Button label="Reset demo data" variant="outline" onPress={reset} />
      </Card>
      <Button
        label="Component showcase (dev)"
        variant="outline"
        onPress={() => router.push('/dev-components')}
      />
    </ScreenContainer>
  );
}
