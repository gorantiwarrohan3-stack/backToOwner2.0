import { Feather } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState, HomeHeader, ItemRow, ReportActionBar, TopBar, useToast } from '@/components';
import { useItemList, useMatchList } from '@/data/hooks';
import { buildingName } from '@/data/repository';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useHomeFilters } from '@/hooks/useHomeFilters';
import { sizes, spacing, useTheme } from '@/theme';
import type { Item } from '@/types';
import { placeLabel } from '@/utils/place';
import { relativeTime } from '@/utils/time';

const HERO_FOUND_ID = 'found-airpods';

function subtitleFor(item: Item): string {
  const place = placeLabel(buildingName(item.buildingId), item.floor);
  return `${place} · ${relativeTime(item.createdAt)}`;
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { breakpoint, columns } = useBreakpoint();
  const toast = useToast();
  const go = useAppNavigation();
  const f = useHomeFilters();
  const { data: items } = useItemList(f.filter);
  const { data: matches } = useMatchList();
  const [refreshing, setRefreshing] = useState(false);

  const newMatch = matches?.find((m) => m.status === 'new');
  const openMatch = () => go('match', newMatch?.id);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 700);
  }, []);

  const header = (
    <HomeHeader
      showBanner={!!newMatch}
      onBannerPress={openMatch}
      queryText={f.queryText}
      onQueryChange={f.setQueryText}
      status={f.status}
      onStatusChange={f.setStatus}
      categories={f.categories}
      onToggleCategory={f.toggleCategory}
      onMore={() => toast.show('More categories coming soon')}
    />
  );

  const bell = (
    <Pressable
      onPress={openMatch}
      accessibilityRole="button"
      accessibilityLabel={newMatch ? 'Notifications, 1 new match' : 'Notifications'}
      hitSlop={8}
      style={{
        width: sizes.touch,
        height: sizes.touch,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Feather name="bell" size={22} color={colors.text} />
      {newMatch ? (
        <View
          style={{
            position: 'absolute',
            top: 11,
            right: 11,
            width: 9,
            height: 9,
            borderRadius: 5,
            backgroundColor: colors.brand.crimson,
          }}
        />
      ) : null}
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <TopBar
        title="BackToOwner"
        leftIcon="menu"
        leftLabel="Menu"
        onLeftPress={() => go('menu')}
        right={bell}
      />
      <FlatList
        key={columns}
        data={items ?? []}
        keyExtractor={(i) => i.id}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? { gap: spacing.block } : undefined}
        ListHeaderComponent={header}
        ListEmptyComponent={
          items ? (
            <EmptyState icon="inbox" message="No items match. Try another category." />
          ) : undefined
        }
        renderItem={({ item }) => (
          <View style={{ flex: 1 }}>
            <ItemRow
              title={item.title}
              status={item.status}
              category={item.category}
              photoUri={item.photoUri}
              subtitle={subtitleFor(item)}
              note={item.placeNote}
              onPress={() =>
                item.id === HERO_FOUND_ID ? go('match', newMatch?.id) : go('item', item.id)
              }
            />
          </View>
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        keyboardShouldPersistTaps="handled"
        style={{ flex: 1 }}
        contentContainerStyle={{
          gap: spacing.block,
          paddingHorizontal: spacing.screenX,
          paddingVertical: spacing.block,
          width: '100%',
          alignSelf: 'center',
          maxWidth: breakpoint === 'wide' && columns === 1 ? sizes.maxContentWidth : undefined,
        }}
      />
      <ReportActionBar onFound={() => go('reportFound')} onLost={() => go('reportLost')} />
    </View>
  );
}
