import { router } from 'expo-router';
import { View } from 'react-native';
import { AppText, Button, Card, StrengthBars } from '@/components';
import { MatchScaffold } from '@/screens/match/MatchScaffold';
import { spacing } from '@/theme';
import type { Strength } from '@/types';

const CLUES = [
  'What the item is (AI reads the photo ✦)',
  "Your words vs. the finder's words",
  'Building and floor',
  'Time lost vs. time found',
];

const LEVELS: { strength: Strength; text: string }[] = [
  { strength: 'very_strong', text: 'Very strong — all 4 agree' },
  { strength: 'strong', text: 'Strong — 3 agree, none conflict' },
  { strength: 'possible', text: 'Possible — 2 agree' },
];

/** T2-2b: plain-language explanation of how matches are made. */
export default function HowMatchingWorksScreen() {
  return (
    <MatchScaffold
      title="How matching works"
      footer={<Button label="Back to the match" variant="outline" onPress={() => router.back()} />}
    >
      <Card style={{ gap: spacing.sm }}>
        <AppText variant="heading" accessibilityRole="header">
          We compare 4 clues
        </AppText>
        {CLUES.map((clue, i) => (
          <AppText key={clue} variant="body" muted>{`${i + 1}. ${clue}`}</AppText>
        ))}
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <AppText variant="heading" accessibilityRole="header">
          Strength
        </AppText>
        {LEVELS.map(({ strength, text }) => (
          <View
            key={strength}
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}
          >
            <StrengthBars strength={strength} barsOnly />
            <AppText variant="body" style={{ flex: 1 }}>
              {text}
            </AppText>
          </View>
        ))}
        <AppText variant="caption" muted>
          We don&apos;t alert you below &quot;Possible&quot;.
        </AppText>
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <AppText variant="heading" accessibilityRole="header">
          You stay in control
        </AppText>
        <AppText variant="caption" muted>
          Nothing is handed over automatically. You and the finder confirm in chat, at a staffed
          Safe Zone.
        </AppText>
      </Card>
    </MatchScaffold>
  );
}
