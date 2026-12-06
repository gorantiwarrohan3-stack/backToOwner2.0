import { View } from 'react-native';
import { AppText, ItemRow } from '@/components';
import { useMyPosts } from '@/data/hooks';
import { itemPlaceLabel } from '@/data/repository';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { spacing } from '@/theme';
import { relativeTime } from '@/utils/time';

/** The user's own posts, newest first. Closed ones carry a "Returned" tag. */
export function MyPostsSection() {
  const go = useAppNavigation();
  const { data: posts } = useMyPosts();
  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="label" muted accessibilityRole="header">
        My posts
      </AppText>
      {posts?.length === 0 ? (
        <AppText variant="body" muted>
          You have not posted anything yet.
        </AppText>
      ) : null}
      {(posts ?? []).map((item) => (
        <ItemRow
          key={item.id}
          title={item.title}
          status={item.status}
          category={item.category}
          photoUri={item.photoUri}
          subtitle={`${itemPlaceLabel(item)} · ${relativeTime(item.createdAt)}`}
          closedLabel={item.closed ? 'Returned' : undefined}
          onPress={() => go('item', item.id)}
        />
      ))}
    </View>
  );
}
