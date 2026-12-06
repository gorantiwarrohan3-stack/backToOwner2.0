import { View } from 'react-native';
import { AiTagPill, AppText, UserWordsBox } from '@/components';
import { spacing, useTheme } from '@/theme';
import type { Item } from '@/types';

/** AI tags (violet dashed) and the poster's own words (solid box), kept clearly apart. */
export function ItemTagsSection({ item }: { item: Item }) {
  const { colors } = useTheme();
  const tags = item.aiTags.filter((t) => t.kept);
  const words = item.userWords?.trim();
  if (tags.length === 0 && !words) return null;
  return (
    <View style={{ gap: spacing.block }}>
      {tags.length > 0 ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="label" color={colors.brand.aiViolet}>
            ✦ AI suggested from the photo
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {tags.map((t) => (
              <AiTagPill key={t.label} label={t.label} />
            ))}
          </View>
        </View>
      ) : null}
      {words ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="label" muted>
            {"In the poster's own words"}
          </AppText>
          <UserWordsBox>
            <AppText variant="body">{`"${words}"`}</AppText>
          </UserWordsBox>
        </View>
      ) : null}
    </View>
  );
}
