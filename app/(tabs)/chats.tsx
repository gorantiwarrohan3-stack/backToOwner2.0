import { FlatList } from 'react-native';
import { EmptyState, ScreenContainer, ThreadRow, TopBar } from '@/components';
import { useThreads } from '@/data/hooks';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { useNow } from '@/hooks/useNow';
import { spacing } from '@/theme';
import { relativeTime } from '@/utils/time';

export default function ChatsScreen() {
  const { data: threads } = useThreads();
  const go = useAppNavigation();
  const now = useNow();
  return (
    <ScreenContainer padded={false}>
      <TopBar title="Chats" />
      <FlatList
        style={{ flex: 1 }}
        data={threads ?? []}
        keyExtractor={(t) => t.matchId}
        renderItem={({ item }) => (
          <ThreadRow
            itemTitle={item.itemTitle}
            lastMessage={item.lastMessage}
            timeLabel={relativeTime(item.lastAt, now)}
            unread={item.unread}
            onPress={() => go('matchChat', item.matchId)}
          />
        )}
        ListEmptyComponent={
          threads ? (
            <EmptyState
              icon="message-circle"
              message="No chats yet. Chats open after an owner check."
            />
          ) : undefined
        }
        contentContainerStyle={{
          gap: spacing.block,
          paddingHorizontal: spacing.screenX,
          paddingVertical: spacing.block,
          flexGrow: 1,
        }}
      />
    </ScreenContainer>
  );
}
