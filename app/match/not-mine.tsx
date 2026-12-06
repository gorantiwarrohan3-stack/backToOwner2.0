import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Button, Chip, InfoBox } from '@/components';
import { repository } from '@/data/repository';
import { MatchScaffold, useMatchId } from '@/screens/match/MatchScaffold';
import { useClaimDraft } from '@/store/useClaimDraft';
import { sizes, spacing, useTheme } from '@/theme';

const REASONS = [
  'Different model',
  'Different color',
  'No sticker',
  'Wrong place',
  'Photo unclear',
];

/** T2-2c: dismiss a match, with optional reasons. */
export default function NotMineScreen() {
  const { colors } = useTheme();
  const id = useMatchId();
  const [reasons, setReasons] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const toggle = (reason: string) =>
    setReasons((r) => (r.includes(reason) ? r.filter((x) => x !== reason) : [...r, reason]));

  const done = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (id) await repository.dismissMatch(id, reasons);
      useClaimDraft.getState().reset();
      router.dismissTo('/');
    } finally {
      setBusy(false);
    }
  };

  return (
    <MatchScaffold
      title="Not yours?"
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button label="Done" onPress={done} loading={busy} />
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="link"
            accessibilityLabel="Actually, take me back"
            style={{ minHeight: sizes.touch, alignItems: 'center', justifyContent: 'center' }}
          >
            <AppText variant="body" color={colors.textMuted} weight="Inter_700Bold">
              Actually, take me back
            </AppText>
          </Pressable>
        </View>
      }
    >
      <AppText variant="body" muted>
        What&apos;s different? (optional — helps future matches)
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {REASONS.map((reason) => (
          <Chip
            key={reason}
            label={reason}
            variant="reason"
            selected={reasons.includes(reason)}
            onPress={() => toggle(reason)}
          />
        ))}
      </View>
      <InfoBox tone="muted">
        {"We'll keep watching and alert you only for Possible or stronger matches."}
      </InfoBox>
    </MatchScaffold>
  );
}
