import { View } from 'react-native';
import { spacing, useTheme } from '@/theme';
import type { AiTag } from '@/types';
import { AppText } from './AppText';
import { Card } from './Card';
import { Chip } from './Chip';

export interface AiTagsCardProps {
  tags: AiTag[];
  loading: boolean;
  onToggle: (label: string) => void;
}

/** Dashed violet card of removable AI suggestions. Always visually distinct from the user's words. */
export function AiTagsCard({ tags, loading, onToggle }: AiTagsCardProps) {
  const { colors } = useTheme();
  const violet = colors.brand.aiViolet;
  return (
    <Card dashedColor={violet}>
      <AppText variant="label" color={violet}>
        ✦ AI SUGGESTED FROM YOUR PHOTO
      </AppText>
      {loading ? (
        <AppText variant="body" muted>
          Reading your photo…
        </AppText>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {tags.map((t) => (
            <Chip
              key={t.label}
              variant="ai"
              label={t.label}
              selected={t.kept}
              onPress={() => onToggle(t.label)}
              accessibilityLabel={`${t.label}, AI suggestion, ${t.kept ? 'kept' : 'dropped'}`}
            />
          ))}
        </View>
      )}
      <AppText variant="caption" muted>
        {tags.some((t) => t.label === 'Soap')
          ? 'Tap to keep or drop. AI can be wrong — "Soap" is not this item.'
          : 'Tap to keep or drop. AI can be wrong.'}
      </AppText>
    </Card>
  );
}
