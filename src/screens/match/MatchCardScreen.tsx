import { ActivityIndicator, Pressable, View, useWindowDimensions } from 'react-native';
import {
  Button,
  Card,
  ClueRow,
  EmptyState,
  Icon,
  StrengthBars,
  WarnBox,
  useToast,
} from '@/components';
import { useMatchDetail } from '@/data/hooks';
import { repository } from '@/data/repository';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { sizes, spacing, useTheme } from '@/theme';
import { CompareColumns } from './CompareColumns';
import { MatchScaffold, useMatchId } from './MatchScaffold';

export const MATCH_WARNING =
  'AI matches can be wrong. Compare the photo yourself — the finder will ask you a question only the owner can answer.';

const LARGE_FONT_SCALE = 1.15;

/** T2-2: Explainable Match Card. */
export function MatchCardScreen() {
  const { colors } = useTheme();
  const go = useAppNavigation();
  const toast = useToast();
  const id = useMatchId();
  const { width, height, fontScale } = useWindowDimensions();
  // Large text or a short window: stack the two outline buttons, and in landscape let the
  // actions scroll with the page instead of pinning them over most of the screen.
  const stacked = fontScale > LARGE_FONT_SCALE;
  const landscape = width > height;
  const { data, loading } = useMatchDetail(id);

  const help = (
    <Pressable
      onPress={() => go('matchHow', id)}
      accessibilityRole="button"
      accessibilityLabel="How matching works"
      hitSlop={8}
      style={{
        width: sizes.touch,
        height: sizes.touch,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name="help-circle" size={22} color={colors.text} />
    </Pressable>
  );

  if (!data) {
    return (
      <MatchScaffold title="Possible match">
        {loading ? (
          <ActivityIndicator color={colors.brand.crimson} accessibilityLabel="Loading match" />
        ) : (
          <EmptyState icon="search" message="We couldn't find that match." />
        )}
      </MatchScaffold>
    );
  }

  const { match, lost, found } = data;

  const verify = async () => {
    try {
      await repository.beginVerification(match.id);
    } catch {
      toast.show("Couldn't start verification. Try again.");
      return;
    }
    go('matchOwnerCheck', match.id);
  };

  const actions = (
    <View style={{ gap: spacing.sm }}>
      <Button label="It's mine — verify" onPress={verify} />
      <View style={{ flexDirection: stacked ? 'column' : 'row', gap: spacing.sm }}>
        <Button
          label="Not sure — ask finder"
          variant="outline"
          flex={!stacked}
          onPress={() => go('matchAskFinder', match.id)}
        />
        <Button
          label="Not mine"
          variant="outline"
          flex={!stacked}
          onPress={() => go('matchNotMine', match.id)}
        />
      </View>
    </View>
  );

  return (
    <MatchScaffold title="Possible match" right={help} footer={landscape ? undefined : actions}>
      <CompareColumns lost={lost} found={found} />
      <StrengthBars strength={match.strength} />
      <Card style={{ gap: spacing.md }}>
        {match.clues.map((clue) => (
          <ClueRow
            key={clue.kind}
            state={clue.state === 'agree' ? 'ok' : 'unsure'}
            title={clue.title}
            detail={clue.detail}
            aiRead={clue.aiRead}
          />
        ))}
      </Card>
      <WarnBox>{MATCH_WARNING}</WarnBox>
      {landscape ? actions : null}
    </MatchScaffold>
  );
}
