import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { TextInput, View } from 'react-native';
import {
  AppText,
  Button,
  Card,
  Chip,
  ScreenContainer,
  Switch,
  TopBar,
  useToast,
  HomeButton,
} from '@/components';
import { repository } from '@/data/repository';
import { useReportDraft } from '@/store/useReportDraft';
import { radius, spacing, typography, useTheme } from '@/theme';
import type { ItemStatus } from '@/types';
import { draftToItem } from '@/utils/draft';
import { ReviewSummaryCard } from './ReviewSummaryCard';
import { reportCopy, reportPath } from './reportCopy';

const OWNER_CHECK_EXAMPLES = [
  'What sticker or mark is on it?',
  'What color is the case or strap?',
  "What's on the lock screen?",
] as const;

const OWNER_CHECK_TIP = 'Ask something the owner would know, not a serial number.';

const FOUND_HINT =
  "Claimers must answer before they can chat with you. Only you see answers. Don't mention this detail in your post.";

export function ReviewStep({ status }: { status: ItemStatus }) {
  const { colors } = useTheme();
  const toast = useToast();
  const draft = useReportDraft((s) => s.draft);
  const patch = useReportDraft((s) => s.patch);
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);
  const found = status === 'found';

  // Opened without a finished draft (e.g. after a reset): send the user to the start once.
  useEffect(() => {
    const d = useReportDraft.getState().draft;
    if ((!d.buildingId && !d.pin) || !d.category)
      router.replace(reportPath(status, 'photo') as never);
  }, [status]);

  const onPost = async () => {
    if (submitting.current) return;
    const item = draftToItem({ ...draft, status });
    if (!item) {
      toast.show('Add a category and a building first.');
      return;
    }
    submitting.current = true;
    setLoading(true);
    try {
      const created = await repository.createItem(item);
      // The draft is reset by the Posted screen once it has mounted.
      router.replace({
        pathname: reportPath(status, 'posted'),
        params: { id: created.id },
      } as never);
    } catch {
      toast.show('Could not post. Please try again.');
      submitting.current = false;
      setLoading(false);
    }
  };

  const fieldLabel = found ? 'Owner check (optional)' : "A detail only you'd know";
  const placeholder = found ? 'What sticker is on the case?' : 'e.g., a sticker on the lid';
  const value = found ? draft.ownerCheckQuestion : draft.knownDetail;

  return (
    <ScreenContainer
      scroll
      keyboardAvoiding
      footer={<Button label={reportCopy[status].postLabel} loading={loading} onPress={onPost} />}
      header={
        <TopBar
          title="Review & post"
          leftIcon="arrow-left"
          onLeftPress={() => router.back()}
          right={<HomeButton guardReportDraft />}
        />
      }
    >
      <ReviewSummaryCard
        draft={{ ...draft, status }}
        onEdit={() => router.dismissTo(reportPath(status, 'describe') as never)}
      />
      {found ? (
        <Card>
          <Switch
            label="Blur names / ID numbers in photo"
            value={draft.blurPhoto}
            onValueChange={(blurPhoto) => patch({ blurPhoto })}
          />
        </Card>
      ) : null}
      <View style={{ gap: spacing.sm }}>
        <AppText variant="label" muted>
          {fieldLabel}
        </AppText>
        <TextInput
          value={value}
          onChangeText={(v) => patch(found ? { ownerCheckQuestion: v } : { knownDetail: v })}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={fieldLabel}
          style={[
            typography.body,
            {
              color: colors.text,
              minHeight: 48,
              paddingHorizontal: spacing.md,
              borderRadius: radius.button,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
            },
          ]}
        />
        {found ? (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {OWNER_CHECK_EXAMPLES.map((q) => (
                <Chip
                  key={q}
                  label={q}
                  selected={value === q}
                  onPress={() => patch({ ownerCheckQuestion: q })}
                  accessibilityLabel={`Use example question: ${q}`}
                />
              ))}
            </View>
            <AppText variant="caption" muted>
              {OWNER_CHECK_TIP}
            </AppText>
          </>
        ) : null}
        <AppText variant="caption" muted>
          {found ? FOUND_HINT : 'For the finder to verify.'}
        </AppText>
      </View>
    </ScreenContainer>
  );
}
