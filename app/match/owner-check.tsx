import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import {
  AppText,
  Button,
  Card,
  ConfirmSheet,
  Icon,
  InfoBox,
  useToast,
} from '@/components';
import { useMatchDetail } from '@/data/hooks';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { MatchInput } from '@/screens/match/MatchInput';
import { MatchScaffold, useMatchId } from '@/screens/match/MatchScaffold';
import { useClaimDraft } from '@/store/useClaimDraft';
import { radius, sizes, spacing, useTheme } from '@/theme';

/** T2-3: the finder's owner-check question, an answer and optional extra proof. */
export default function OwnerCheckScreen() {
  const { colors } = useTheme();
  const go = useAppNavigation();
  const toast = useToast();
  const id = useMatchId();
  const { data } = useMatchDetail(id);
  const answer = useClaimDraft((s) => s.answer);
  const photo = useClaimDraft((s) => s.extraPhotoUri);
  const { open, setAnswer, setExtraPhoto } = useClaimDraft.getState();
  const [confirmEmpty, setConfirmEmpty] = useState(false);

  useEffect(() => {
    if (id) open(id);
  }, [id, open]);

  const question = data?.found?.ownerCheckQuestion?.trim();

  const pickPhoto = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });
      if (!res.canceled && res.assets[0]) setExtraPhoto(res.assets[0].uri);
    } catch {
      toast.show('Could not open the gallery.');
    }
  };

  const send = () => {
    setConfirmEmpty(false);
    // The chat itself is Part B; the answer and photo stay in the claim draft until then.
    go('matchChat', id);
  };

  const onSend = () => (answer.trim() ? send() : setConfirmEmpty(true));

  return (
    <MatchScaffold
      title="Prove it's yours"
      footer={<Button label="Send answer & open chat" onPress={onSend} />}
    >
      {question ? (
        <>
          <AppText variant="body" muted>
            The finder asks:
          </AppText>
          <Card>
            <AppText variant="heading" accessibilityLabel={`The finder asks: ${question}`}>
              {`"${question}"`}
            </AppText>
          </Card>
        </>
      ) : (
        <InfoBox tone="muted">
          {"The finder didn't set a question. You can add proof or continue."}
        </InfoBox>
      )}

      <MatchInput
        value={answer}
        onChangeText={setAnswer}
        placeholder="Your answer"
        accessibilityLabel="Your answer to the owner check"
      />
      <AppText variant="caption" muted>
        Your answer goes only to the finder. Wrong answers can still chat — the finder decides.
      </AppText>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="label" muted>
          Extra proof (optional)
        </AppText>
        {photo ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Image
              source={{ uri: photo }}
              accessibilityLabel="Extra proof photo"
              accessibilityIgnoresInvertColors
              style={{ width: sizes.thumbMd, height: sizes.thumbMd, borderRadius: radius.thumb }}
            />
            <Button
              label="Remove photo"
              variant="outline"
              flex
              onPress={() => setExtraPhoto(undefined)}
            />
          </View>
        ) : (
          <Pressable
            onPress={pickPhoto}
            accessibilityRole="button"
            accessibilityLabel="Add a photo, for example you with the AirPods"
            style={{
              minHeight: sizes.touch,
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sm,
              paddingHorizontal: spacing.md,
              borderRadius: radius.button,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
            }}
          >
            <Icon name="plus" size={16} color={colors.textMuted} />
            <AppText variant="body" muted style={{ flex: 1 }}>
              Add a photo (e.g., you with the AirPods)
            </AppText>
          </Pressable>
        )}
      </View>

      <ConfirmSheet
        visible={confirmEmpty}
        title="Send without an answer?"
        keepLabel="Add an answer"
        confirmLabel="Send anyway"
        onKeep={() => setConfirmEmpty(false)}
        onConfirm={send}
      />
    </MatchScaffold>
  );
}
