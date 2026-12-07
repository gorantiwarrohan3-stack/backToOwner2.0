import { router } from 'expo-router';
import {
  AppText,
  Button,
  Card,
  HomeButton,
  ScreenContainer,
  Switch,
  TopBar,
  useToast,
} from '@/components';
import { goHome } from '@/components/HomeButton';
import { useMatchList } from '@/data/hooks';
import { repository } from '@/data/repository';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { useSettings } from '@/store/useSettings';
import { spacing } from '@/theme';

/** Demo tools (PRD section 12): everything a facilitator needs to run the two tasks. */
export function DemoScreen() {
  const go = useAppNavigation();
  const toast = useToast();
  const { data: matches } = useMatchList();
  const hideAiMistakes = useSettings((s) => s.hideAiMistakes);
  const setHideAiMistakes = useSettings((s) => s.setHideAiMistakes);
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const openPossible = () => {
    const possible = matches?.find((m) => m.strength === 'possible');
    if (possible) go('match', possible.id);
    else toast.show('Nothing to show right now');
  };

  const reset = async () => {
    try {
      await repository.resetDemo();
    } catch {
      toast.show("Couldn't reset the demo data. Try again.");
      return;
    }
    toast.show('Demo data reset');
    goHome();
  };

  return (
    <ScreenContainer
      scroll
      header={
        <TopBar
          title="Demo tools"
          leftIcon="arrow-left"
          onLeftPress={leave}
          right={<HomeButton />}
        />
      }
    >
      <Card style={{ gap: spacing.md }}>
        <Button label="Simulate match alert" variant="outline" onPress={() => go('matchAlert')} />
        <Button label="Open Possible match" variant="outline" onPress={openPossible} />
        <Button label="Reset demo data" variant="outline" onPress={reset} />
      </Card>
      <Card>
        <Switch
          label="Show AI mistakes"
          hint='Shows the wrong "Soap" tag in AI suggestions.'
          value={!hideAiMistakes}
          onValueChange={(show) => setHideAiMistakes(!show)}
        />
      </Card>
      {__DEV__ ? (
        <Button
          label="Component showcase (dev)"
          variant="outline"
          onPress={() => router.push('/dev-components')}
        />
      ) : null}
      <AppText variant="caption" muted>
        Reset keeps your theme choice.
      </AppText>
    </ScreenContainer>
  );
}
