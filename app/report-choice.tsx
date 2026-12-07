import { router } from 'expo-router';
import { AppText, ChoiceCard, ScreenContainer, TopBar } from '@/components';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { spacing } from '@/theme';

export default function ReportChoiceScreen() {
  const go = useAppNavigation();
  return (
    <ScreenContainer
      scroll
      header={
        <TopBar
          title="Report an item"
          leftIcon="x"
          leftLabel="Close"
          onLeftPress={() => router.back()}
        />
      }
    >
      <AppText variant="display" accessibilityRole="header" style={{ paddingTop: spacing.lg }}>
        What happened?
      </AppText>
      <ChoiceCard
        tone="found"
        icon="camera"
        title="I found something"
        subtitle="Snap it, we'll find the owner"
        onPress={() => go('reportFound')}
      />
      <ChoiceCard
        tone="lost"
        icon="search"
        title="I lost something"
        subtitle="Describe it, we'll watch for matches"
        onPress={() => go('reportLost')}
      />
      <AppText variant="caption" muted style={{ textAlign: 'center' }}>
        Both take 3 quick steps.
      </AppText>
    </ScreenContainer>
  );
}
