import { router } from 'expo-router';
import { PlaceholderScreen } from '@/components';

export default function ReportChoiceScreen() {
  return (
    <PlaceholderScreen
      topBar={{
        title: 'What happened?',
        leftIcon: 'x',
        leftLabel: 'Close',
        onLeftPress: () => router.back(),
      }}
      icon="help-circle"
      title="Report choice"
      message="Found / Lost choice cards arrive in Phase 1."
    />
  );
}
