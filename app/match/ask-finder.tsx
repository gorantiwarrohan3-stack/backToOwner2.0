import { useEffect } from 'react';
import { View } from 'react-native';
import { AppText, Button, Chip, InfoBox } from '@/components';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { MatchInput } from '@/screens/match/MatchInput';
import { MatchScaffold, useMatchId } from '@/screens/match/MatchScaffold';
import { useClaimDraft } from '@/store/useClaimDraft';
import { spacing } from '@/theme';

const QUICK_QUESTIONS = [
  'Is there a sticker on the back?',
  'Pro or regular?',
  'Can you send another photo?',
];

/** T2-4b: pick or type questions to carry into the chat after the owner check. */
export default function AskFinderScreen() {
  const go = useAppNavigation();
  const id = useMatchId();
  const selected = useClaimDraft((s) => s.quickQuestions);
  const custom = useClaimDraft((s) => s.customQuestion);
  const { open, toggleQuickQuestion, setCustomQuestion } = useClaimDraft.getState();

  useEffect(() => {
    if (id) open(id);
  }, [id, open]);

  return (
    <MatchScaffold
      title="Ask the finder"
      footer={<Button label="Continue to owner check" onPress={() => go('matchOwnerCheck', id)} />}
    >
      <InfoBox tone="ok">🔒 You&apos;ll answer the owner check first, then ask anything.</InfoBox>
      <AppText variant="body" muted>
        Quick questions:
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {QUICK_QUESTIONS.map((q) => (
          <Chip
            key={q}
            label={q}
            variant="reason"
            selected={selected.includes(q)}
            onPress={() => toggleQuickQuestion(q)}
          />
        ))}
      </View>
      <MatchInput
        multiline
        value={custom}
        onChangeText={setCustomQuestion}
        placeholder="Type a question…"
        accessibilityLabel="Type a question for the finder"
      />
    </MatchScaffold>
  );
}
