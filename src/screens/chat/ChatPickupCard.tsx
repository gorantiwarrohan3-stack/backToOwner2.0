import { View } from 'react-native';
import { ActivePickupCard } from '@/components';
import { getSafeZone } from '@/data/repository';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { useNow } from '@/hooks/useNow';
import { spacing } from '@/theme';
import type { Match } from '@/types';
import { pickupCardState } from '@/utils/pickup';

/** Pinned under the chat header while the pickup is set. Gone once the match is reunited. */
export function ChatPickupCard({ match }: { match: Match | undefined }) {
  const go = useAppNavigation();
  const now = useNow();
  const zone = getSafeZone(match?.pickup?.safeZoneId);
  if (match?.status !== 'pickup_set' || !match.pickup || !zone) return null;
  return (
    <View style={{ paddingHorizontal: spacing.screenX, paddingTop: spacing.sm }}>
      <ActivePickupCard
        deskName={zone.name}
        {...pickupCardState(match.pickup.timeISO, now)}
        onShowCode={() => go('matchPickupSet', match.id)}
      />
    </View>
  );
}
