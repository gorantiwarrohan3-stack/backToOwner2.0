import { View } from 'react-native';
import { AiTagPill, AppText, Card, Icon, ItemThumb, UserWordsBox } from '@/components';
import { buildingName, safeZoneForBuilding } from '@/data/repository';
import { spacing, useTheme } from '@/theme';
import type { ReportDraft } from '@/types';
import { placeLabel } from '@/utils/place';
import { reportCopy } from './reportCopy';

export interface ReviewSummaryCardProps {
  draft: ReportDraft;
  onEdit: () => void;
}

/** T1-5 summary: thumbnail, headline, place, custody, kept AI tags, and the user's own words. */
export function ReviewSummaryCard({ draft, onEdit }: ReviewSummaryCardProps) {
  const { colors } = useTheme();
  const found = draft.status === 'found';
  const zone =
    found && draft.custody === 'safe_zone' ? safeZoneForBuilding(draft.buildingId) : undefined;
  const keptTags = draft.aiTags.filter((t) => t.kept);
  const words = draft.userWords.trim();
  const place = placeLabel(buildingName(draft.buildingId ?? ''), draft.floor);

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
            <Icon name="shield" size={14} color={colors.brand.safeZone} />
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
            <AppText
              variant="caption"
              color={colors.brand.crimson}
              weight="Inter_700Bold"
              accessibilityRole="link"
              accessibilityLabel="Edit your words"
              onPress={onEdit}
              style={{ minHeight: 32, textAlignVertical: 'center' }}
            >
              Edit
            </AppText>
          </View>
        ) : null}
      </View>
    </Card>
  );
}
