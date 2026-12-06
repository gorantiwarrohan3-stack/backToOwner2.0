import { router, Stack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, TextInput, View } from 'react-native';
import { AppText, Button, Card, Chip, Icon, ScreenContainer, TopBar } from '@/components';
import { useMatchDetail } from '@/data/hooks';
import { repository } from '@/data/repository';
import { useMatchId } from '@/screens/match/MatchScaffold';
import { useClaimDraft } from '@/store/useClaimDraft';
import { radius, sizes, spacing, typography, useTheme } from '@/theme';

const FEEDBACK = [
  { id: 'yes', label: '👍 Yes' },
  { id: 'somewhat', label: '😐 Somewhat' },
  { id: 'no', label: '👎 No' },
] as const;

type FeedbackId = (typeof FEEDBACK)[number]['id'];

const goHome = () => router.dismissTo('/');

/** T2-7. Arriving here closes both posts; back and Done both go Home. */
export function ReunitedScreen() {
  const { colors } = useTheme();
  const id = useMatchId();
  const { data } = useMatchDetail(id);
  const [feedback, setFeedback] = useState<FeedbackId | null>(null);
  const [thanks, setThanks] = useState('');
  const closed = useRef(false);

  // Close both posts once on arrival. They drop off Home and the Map pins.
  useEffect(() => {
    if (!id || closed.current) return;
    closed.current = true;
    repository.closeMatch(id).catch(() => {
      closed.current = false;
    });
    useClaimDraft.getState().reset();
  }, [id]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goHome();
      return true;
    });
    return () => sub.remove();
  }, []);

  const title = data?.lost?.title ?? data?.found?.title ?? 'Your item';

  return (
    <ScreenContainer
      scroll
      keyboardAvoiding
      footer={<Button label="Done" onPress={goHome} />}
      header={
        <TopBar title="Reunited" leftIcon="arrow-left" leftLabel="Home" onLeftPress={goHome} />
      }
    >
      <Stack.Screen options={{ gestureEnabled: false }} />
      <View style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg }}>
        <Icon name="award" size={sizes.thumbMd * 0.7} color={colors.foundText} />
        <AppText variant="display" style={{ textAlign: 'center' }} accessibilityRole="header">
          {`${title} back with their owner`}
        </AppText>
        <AppText variant="body" muted style={{ textAlign: 'center' }}>
          Both posts are closed and removed from the map.
        </AppText>
      </View>

      <Card style={{ gap: spacing.md }}>
        <AppText variant="heading">Did &quot;Why this match?&quot; help you decide?</AppText>
        <View
          accessibilityRole="radiogroup"
          style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}
        >
          {FEEDBACK.map((f) => (
            <Chip
              key={f.id}
              label={f.label}
              selected={feedback === f.id}
              onPress={() => setFeedback(f.id)}
            />
          ))}
        </View>
      </Card>

      <TextInput
        value={thanks}
        onChangeText={setThanks}
        placeholder="Say thanks to the finder (optional)"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Say thanks to the finder (optional)"
        multiline
        style={[
          typography.body,
          {
            color: colors.text,
            minHeight: 72,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            textAlignVertical: 'top',
            borderRadius: radius.button,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
          },
        ]}
      />
    </ScreenContainer>
  );
}
