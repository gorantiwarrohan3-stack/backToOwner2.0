import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import {
  AppText,
  Button,
  Card,
  EmptyState,
  HomeButton,
  Icon,
  InfoBox,
  ScreenContainer,
  TopBar,
  useToast,
} from '@/components';
import { useMatchDetail } from '@/data/hooks';
import { getSafeZone } from '@/data/repository';
import { hrefFor, useAppNavigation } from '@/hooks/useAppNavigation';
import { useMatchId } from '@/screens/match/MatchScaffold';
import { radius, sizes, spacing, useTheme } from '@/theme';
import { openDirections } from '@/utils/directions';
import { formatPickupTime } from '@/utils/pickup';

/** T2-6. Everything shown here comes from `match.pickup`, the same record T2-5 writes. */
export function PickupSetScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const go = useAppNavigation();
  const id = useMatchId();
  const { data, loading } = useMatchDetail(id);
  const match = data?.match;
  const pickup = match?.pickup;
  const zone = getSafeZone(pickup?.safeZoneId);
  // Opened cold (Home card, no history): back goes Home instead of doing nothing.
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // Only once loading has finished and the match really has no pickup: choose a spot first.
  // Updates to `pickup` (Change time) never trigger this, because the value stays defined.
  useEffect(() => {
    if (!id || loading || !match || pickup) return;
    const href = hrefFor('matchPickupSpot', id);
    if (href) router.replace(href as never);
  }, [id, loading, match, pickup]);

  if (!pickup || !zone) {
    return (
      <ScreenContainer>
        <TopBar
          title="Pickup set"
          leftIcon="arrow-left"
          onLeftPress={leave}
          right={<HomeButton />}
        />
        {loading ? null : <EmptyState message="Nothing to show right now." />}
      </ScreenContainer>
    );
  }

  const directions = async () => {
    const ok = await openDirections(zone);
    if (!ok) toast.show("Couldn't open Google Maps");
  };

  return (
    <ScreenContainer
      scroll
      header={
        <TopBar
          title="Pickup set"
          leftIcon="arrow-left"
          onLeftPress={leave}
          right={<HomeButton />}
        />
      }
      footer={
        <Button
          label="I got it back"
          onPress={() => {
            const href = hrefFor('matchReunited', id);
            if (href) router.replace(href as never);
          }}
        />
      }
    >
      <Card style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Icon name="shield" size={20} color={colors.safeZoneText} />
          <AppText variant="title" style={{ flex: 1 }}>
            {zone.name}
          </AppText>
        </View>
        <AppText variant="heading">{`Today · ${formatPickupTime(pickup.timeISO)}`}</AppText>
        <View
          accessible
          accessibilityLabel="Finder notified"
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'flex-start',
            paddingHorizontal: spacing.sm,
            paddingVertical: 2,
            borderRadius: radius.pill,
            backgroundColor: colors.tints.found,
          }}
        >
          <AppText variant="label" color={colors.foundText}>
            Finder notified ✓
          </AppText>
        </View>
      </Card>

      <View
        accessible
        accessibilityLabel={`Show this code at the desk: ${pickup.code.split('').join(' ')}`}
        style={{
          alignItems: 'center',
          gap: spacing.sm,
          padding: spacing.lg,
          borderRadius: radius.card,
          borderWidth: sizes.dashedBorder,
          borderStyle: 'dashed',
          borderColor: colors.brand.safeZone,
          backgroundColor: colors.tints.safeZone,
        }}
      >
        <AppText variant="label" muted>
          Show this code at the desk
        </AppText>
        <AppText variant="code" color={colors.safeZoneText}>
          {pickup.code}
        </AppText>
      </View>
      <InfoBox>Desk staff match the code to the item — no names needed.</InfoBox>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button label="Directions" variant="outline" icon="navigation" flex onPress={directions} />
        <Button
          label="Change time"
          variant="outline"
          flex
          onPress={() => go('matchPickupSpot', id)}
        />
      </View>
    </ScreenContainer>
  );
}
