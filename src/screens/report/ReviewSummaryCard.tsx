import { Pressable, View } from 'react-native';
import { AiTagPill, AppText, Card, Icon, ItemThumb, UserWordsBox } from '@/components';
import { getSafeZone, itemPlaceLabel } from '@/data/repository';
import { fonts, sizes, spacing, useTheme } from '@/theme';
import type { ReportDraft } from '@/types';
import { reportCopy } from './reportCopy';

export interface ReviewSummaryCardProps {
  draft: ReportDraft;
  onEdit: () => void;
}

/** T1-5 summary: thumbnail, headline, place, custody, kept AI tags, and the user's own words. */
export function ReviewSummaryCard({ draft, onEdit }: ReviewSummaryCardProps) {
  const { colors } = useTheme();
  const found = draft.status === 'found';
  const zone = found && draft.custody === 'safe_zone' ? getSafeZone(draft.safeZoneId) : undefined;
  const keptTags = draft.aiTags.filter((t) => t.kept);
  const words = draft.userWords.trim();
  const place = itemPlaceLabel(draft);

  return (
    <Card style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
      <ItemThumb photoUri={draft.photoUri} category={draft.category} />
      <View style={{ flex: 1, gap: spacing.xs }}>
        <AppText variant="heading">{`${reportCopy[draft.status].reviewHeading} · ${draft.category ?? ''}`}</AppText>
        <AppText variant="caption" muted>
          {place}
        </AppText>
        {draft.placeNote.trim() ? (
          <AppText variant="caption" muted>
            {draft.placeNote.trim()}
          </AppText>
        ) : null}
        {!found && draft.lostWhen ? (
          <AppText variant="caption" muted>{`About when: ${draft.lostWhen}`}</AppText>
        ) : null}
        {zone ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
            <AppText variant="caption" muted>{`Now at: ${zone.name}`}</AppText>
            <Icon name="shield" size={14} color={colors.safeZoneText} />
          </View>
        ) : null}
        {keptTags.length ? (
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: spacing.xs,
              paddingTop: spacing.xs,
            }}
          >
            {keptTags.map((t) => (
              <AiTagPill key={t.label} label={t.label} />
            ))}
          </View>
        ) : null}
        {words ? (
          <View style={{ paddingTop: spacing.xs, gap: spacing.xs }}>
            <UserWordsBox>
              <AppText variant="body">{`"${words}"`}</AppText>
            </UserWordsBox>
            <Pressable
              onPress={onEdit}
              accessibilityRole="link"
              accessibilityLabel="Edit your words"
              hitSlop={8}
              style={{
                minHeight: sizes.touch,
                alignSelf: 'flex-start',
                justifyContent: 'center',
                paddingRight: spacing.md,
              }}
            >
              <AppText variant="caption" color={colors.linkText} weight={fonts.bold}>
                Edit
              </AppText>
            </Pressable>
          </View>
        ) : null}
      </View>
    </Card>
  );
}
