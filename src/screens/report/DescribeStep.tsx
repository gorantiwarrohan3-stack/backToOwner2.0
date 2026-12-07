import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import {
  AiTagsCard,
  AppText,
  Button,
  FieldRow,
  ItemThumb,
  PickerSheet,
  ScreenContainer,
  StepBar,
  TopBar,
  UserWordsBox,
  HomeButton,
} from '@/components';
import { repository } from '@/data/repository';
import { useReportDraft } from '@/store/useReportDraft';
import { fonts, sizes, spacing, typography, useTheme } from '@/theme';
import type { Category, ItemStatus } from '@/types';
import { reportCopy, reportPath } from './reportCopy';

const CATEGORIES: Category[] = [
  'Electronics',
  'Keys',
  'ID cards',
  'Bottles',
  'Clothing',
  'Books',
  'Bags',
  'Other',
];

export function DescribeStep({ status }: { status: ItemStatus }) {
  const { colors } = useTheme();
  const draft = useReportDraft((s) => s.draft);
  const { patch, toggleAiTag, setCategory, applyAiSuggestion } = useReportDraft.getState();
  const [aiFailed, setAiFailed] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const hasPhoto = !!draft.photoUri;
  const needsTags = hasPhoto && draft.aiTags.length === 0;

  useEffect(() => {
    if (!needsTags) return;
    let alive = true;
    repository
      .suggestTags(draft.photoUri)
      // The mock AI always reads the photo as Electronics.
      .then((tags) => alive && applyAiSuggestion(tags, 'Electronics'))
      .catch(() => alive && setAiFailed(true));
    return () => {
      alive = false;
    };
  }, [needsTags, draft.photoUri, applyAiSuggestion]);

  return (
    <ScreenContainer
      scroll
      keyboardAvoiding
      footer={
        <Button
          label="Next: where?"
          onPress={() => router.push(reportPath(status, 'where') as never)}
          accessibilityLabel="Next: where?"
        />
      }
      header={
        <View style={{ gap: spacing.block }}>
          <TopBar
            title={reportCopy[status].title}
            subtitle="2 of 3"
            leftIcon="arrow-left"
            onLeftPress={() => router.back()}
            right={<HomeButton guardReportDraft />}
          />
          <StepBar done={2} />
        </View>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <ItemThumb photoUri={draft.photoUri} category={draft.category} size={44} />
        <AppText variant="caption" muted style={{ flex: 1 }}>
          {hasPhoto ? 'Photo added.' : 'No photo.'}
        </AppText>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="link"
          accessibilityLabel={hasPhoto ? 'Retake photo' : 'Add a photo'}
          hitSlop={8}
          style={{
            minHeight: sizes.touch,
            justifyContent: 'center',
            paddingHorizontal: spacing.sm,
          }}
        >
          <AppText variant="caption" color={colors.linkText} weight={fonts.bold}>
            {hasPhoto ? 'Retake' : 'Add one'}
          </AppText>
        </Pressable>
      </View>

      {hasPhoto ? (
        <AiTagsCard tags={draft.aiTags} loading={needsTags && !aiFailed} onToggle={toggleAiTag} />
      ) : (
        <AppText variant="caption" muted>
          Add a photo to get AI tag suggestions
        </AppText>
      )}

      <View style={{ gap: spacing.sm }}>
        <AppText variant="label" muted accessibilityRole="header">
          Category
        </AppText>
        <FieldRow
          label={draft.category ?? 'Choose a category'}
          aiTag={draft.categoryFromAi}
          onPress={() => setPickerOpen(true)}
          accessibilityLabel={`Category: ${draft.category ?? 'not chosen'}`}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="label" muted accessibilityRole="header">
          Your words (optional)
        </AppText>
        <UserWordsBox>
          <TextInput
            value={draft.userWords}
            onChangeText={(userWords) => patch({ userWords })}
            placeholder="AirPods case, small scratch on lid"
            placeholderTextColor={colors.textMuted}
            multiline
            accessibilityLabel="Your words, optional"
            style={[
              typography.body,
              { color: colors.text, minHeight: 56, textAlignVertical: 'top', padding: 0 },
            ]}
          />
        </UserWordsBox>
        <AppText variant="caption" muted>
          Your words are shown to owners exactly as typed.
        </AppText>
      </View>

      <PickerSheet
        visible={pickerOpen}
        title="Category"
        options={CATEGORIES}
        selected={draft.category}
        onSelect={(c) => {
          setCategory(c as Category);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </ScreenContainer>
  );
}
