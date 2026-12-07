import { Feather } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ActivePickupCard,
  EmptyState,
  HomeHeader,
  ItemRow,
  ReportActionBar,
  TopBar,
  useToast,
} from '@/components';
import { useItemList, useMatchList } from '@/data/hooks';
import { DEMO_MATCH_ID, getSafeZone, itemPlaceLabel } from '@/data/repository';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useHomeFilters } from '@/hooks/useHomeFilters';
import { useNow } from '@/hooks/useNow';
import { sizes, spacing, useTheme } from '@/theme';
import type { Item } from '@/types';
import { activePickupMatch, isAlertActive } from '@/utils/match';
import { pickupCardState } from '@/utils/pickup';
import { relativeTime } from '@/utils/time';

function subtitleFor(item: Item): string {
  const place = itemPlaceLabel(item);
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
  // Same column for the list and the action bar: 560 for one column, wider for the grid.
  const contentMaxWidth =
    columns === 2 ? sizes.maxGridWidth : breakpoint === 'wide' ? sizes.maxContentWidth : undefined;
  const now = useNow();

  // The banner and bell follow the hero demo match until it is dismissed or answered.
  const heroMatch = matches?.find((m) => m.id === DEMO_MATCH_ID);
  const newMatch = isAlertActive(heroMatch) ? heroMatch : undefined;
  const openMatch = () =>
    newMatch ? go('match', newMatch.id) : toast.show('No new matches right now');
  // A Found item with a live match opens that match's card.
  const openItem = (item: Item) => {
    const match = matches?.find((m) => m.foundItemId === item.id && isAlertActive(m));
    if (match) go('match', match.id);
    else go('item', item.id);
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 700);
  }, []);

  // Stays until the match is reunited, even after a restart.
  const pickupMatch = activePickupMatch(matches);
  const pickupDesk = getSafeZone(pickupMatch?.pickup?.safeZoneId);
  const pickupCard =
    pickupMatch?.pickup && pickupDesk ? (
      <ActivePickupCard
        deskName={pickupDesk.name}
        {...pickupCardState(pickupMatch.pickup.timeISO, now)}
        onShowCode={() => go('matchPickupSet', pickupMatch.id)}
      />
    ) : undefined;

  const header = (
    <HomeHeader
      pickupCard={pickupCard}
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
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        paddingTop: insets.top,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }}
    >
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
              onPress={() => openItem(item)}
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
          maxWidth: contentMaxWidth,
        }}
      />
      <ReportActionBar
        maxWidth={contentMaxWidth}
        onFound={() => go('reportFound')}
        onLost={() => go('reportLost')}
      />
    </View>
  );
}
