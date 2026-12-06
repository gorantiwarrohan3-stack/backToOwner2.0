import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AppText, Card, ItemThumb } from '@/components';
import { buildingName } from '@/data/repository';
import { radius, sizes, spacing, useTheme } from '@/theme';
import type { Item } from '@/types';
import { reportBlurb } from '@/utils/match';

function Column({ caption, thumb, text }: { caption: string; thumb: ReactNode; text: string }) {
  return (
    <Card style={{ flex: 1, gap: spacing.sm }}>
      <AppText variant="label" muted>
        {caption}
      </AppText>
      {thumb}
      <AppText variant="body">{text}</AppText>
    </Card>
  );
}

/** Two-column comparison: the owner's lost report next to the finder's report. */
export function CompareColumns({ lost, found }: { lost?: Item; found?: Item }) {
  const { colors } = useTheme();
  const size = sizes.thumbMd - spacing.lg;
  return (
    <View
      accessibilityRole="summary"
      accessibilityLabel="Comparison of your report and the found report"
      style={{ flexDirection: 'row', gap: spacing.md }}
    >
      <Column
        caption="Your report"
        thumb={
          <View
            accessible
            accessibilityLabel="No photo in your report"
            style={{
              width: size,
              height: size,
              borderRadius: radius.thumb,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.surfaceMuted,
            }}
          >
            <AppText variant="title" muted>
              —
            </AppText>
          </View>
        }
        text={lost ? reportBlurb(lost, buildingName(lost.buildingId ?? '')) : ''}
      />
      <Column
        caption="Found report"
        thumb={<ItemThumb category={found?.category} photoUri={found?.photoUri} size={size} />}
        text={found ? reportBlurb(found, buildingName(found.buildingId ?? '')) : ''}
      />
    </View>
  );
}
