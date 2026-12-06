import { View } from 'react-native';
import { AppText, Button, ItemThumb, StatusTag } from '@/components';
import { itemPlaceLabel } from '@/data/repository';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { sizes, spacing } from '@/theme';
import type { Item } from '@/types';
import { relativeTime } from '@/utils/time';

/** One item in the bottom sheet: thumbnail, tag, title, "Building · floor · time", See details. */
export function ItemPreview({ item }: { item: Item }) {
  const go = useAppNavigation();
  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
        <ItemThumb category={item.category} photoUri={item.photoUri} size={sizes.thumbMd * 0.7} />
        <View style={{ flex: 1, gap: 2 }}>
          <StatusTag status={item.status} />
          <AppText variant="heading">{item.title}</AppText>
          <AppText variant="caption" muted>
            {`${itemPlaceLabel(item)} · ${relativeTime(item.createdAt)}`}
          </AppText>
        </View>
      </View>
      <Button label="See details" variant="outline" onPress={() => go('item', item.id)} />
    </View>
  );
}
