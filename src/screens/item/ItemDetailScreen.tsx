import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import {
  AppText,
  EmptyState,
  HomeButton,
  ItemThumb,
  ScreenContainer,
  StatusTag,
  TopBar,
  useToast,
} from '@/components';
import { useItem, useMatchList } from '@/data/hooks';
import { itemPlaceLabel, repository } from '@/data/repository';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { sizes, spacing } from '@/theme';
import { isAlertActive, pickupBlocksClose } from '@/utils/match';
import { relativeTime } from '@/utils/time';
import { ItemActions } from './ItemActions';
import { ItemCustodySection } from './ItemCustodySection';
import { ItemTagsSection } from './ItemTagsSection';

/** Item detail: photo, tag, title, place, time, AI tags vs the poster's words, custody, actions. */
export function ItemDetailScreen() {
  const { id: raw } = useLocalSearchParams<{ id?: string | string[] }>();
  const id = Array.isArray(raw) ? raw[0] : raw;
  const go = useAppNavigation();
  const toast = useToast();
  const { data: item, loading } = useItem(id);
  const { data: matches } = useMatchList();
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const top = (
    <TopBar title="Item" leftIcon="arrow-left" onLeftPress={leave} right={<HomeButton />} />
  );
  if (!item) {
    return (
      <ScreenContainer>
        {top}
        {loading ? null : <EmptyState message="Nothing to show right now." />}
      </ScreenContainer>
    );
  }

  const open = !item.closed;
  const liveMatch = matches?.find((m) => m.foundItemId === item.id && isAlertActive(m));
  const claim = () => {
    if (liveMatch) go('match', liveMatch.id);
    else toast.show('No match to show yet');
  };
  const close = async () => {
    try {
      await repository.closeItem(item.id);
    } catch {
      toast.show("Couldn't close the post. Try again.");
      return;
    }
    toast.show('Post closed');
    leave();
  };

  return (
    <ScreenContainer scroll header={top}>
      <View style={{ alignItems: 'center' }}>
        <ItemThumb category={item.category} photoUri={item.photoUri} size={sizes.thumbMd * 2} />
      </View>
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <StatusTag status={item.status} />
          {item.closed ? (
            <AppText variant="label" muted>
              Returned
            </AppText>
          ) : null}
        </View>
        <AppText variant="display" accessibilityRole="header">
          {item.title}
        </AppText>
        <AppText variant="body" muted>
          {itemPlaceLabel(item)}
        </AppText>
        {item.placeNote ? <AppText variant="body">{item.placeNote}</AppText> : null}
        <AppText variant="caption" muted>
          {relativeTime(item.createdAt)}
        </AppText>
      </View>
      <ItemTagsSection item={item} />
      {item.status === 'found' ? <ItemCustodySection item={item} /> : null}
      {open ? (
        <ItemActions
          canClaim={item.status === 'found' && !item.mine}
          isMine={!!item.mine}
          closeBlocked={pickupBlocksClose(item.id, matches)}
          onClaim={claim}
          onClose={close}
        />
      ) : null}
    </ScreenContainer>
  );
}
