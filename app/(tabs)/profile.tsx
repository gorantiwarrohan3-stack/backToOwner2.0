import {
  ActivePickupCard,
  AppText,
  Card,
  ListRow,
  ScreenContainer,
  SegmentedControl,
  Switch,
  TopBar,
  useToast,
} from '@/components';
import { useMatchList } from '@/data/hooks';
import { getSafeZone } from '@/data/repository';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { useNow } from '@/hooks/useNow';
import { MyPostsSection } from '@/screens/profile/MyPostsSection';
import { ProfileHeader } from '@/screens/profile/ProfileHeader';
import { useSettings } from '@/store/useSettings';
import type { ThemeMode } from '@/theme';
import { activePickupMatch } from '@/utils/match';
import { pickupCardState } from '@/utils/pickup';

const MODES: { value: ThemeMode; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

const NOT_AVAILABLE = 'Not available in this prototype';

export default function ProfileScreen() {
  const themeMode = useSettings((s) => s.themeMode);
  const setThemeMode = useSettings((s) => s.setThemeMode);
  const alertMatches = useSettings((s) => s.alertMatches);
  const setAlertMatches = useSettings((s) => s.setAlertMatches);
  const quietHours = useSettings((s) => s.quietHours);
  const setQuietHours = useSettings((s) => s.setQuietHours);
  const go = useAppNavigation();
  const toast = useToast();
  const now = useNow();
  const { data: matches } = useMatchList();

  const pickup = activePickupMatch(matches);
  const desk = getSafeZone(pickup?.pickup?.safeZoneId);

  return (
    <ScreenContainer scroll header={<TopBar title="Profile" />}>
      <ProfileHeader />
      {pickup?.pickup && desk ? (
        <ActivePickupCard
          deskName={desk.name}
          {...pickupCardState(pickup.pickup.timeISO, now)}
          onShowCode={() => go('matchPickupSet', pickup.id)}
        />
      ) : null}
      <MyPostsSection />
      <Card>
        <AppText variant="label" muted accessibilityRole="header">
          Notifications
        </AppText>
        <Switch
          label="Alert me for Possible or stronger matches"
          value={alertMatches}
          onValueChange={setAlertMatches}
        />
        <Switch label="Quiet hours" value={quietHours} onValueChange={setQuietHours} />
      </Card>
      <Card>
        <AppText variant="label" muted accessibilityRole="header">
          Appearance
        </AppText>
        <SegmentedControl options={MODES} value={themeMode} onChange={setThemeMode} />
      </Card>
      <Card>
        <ListRow label="Demo tools" icon="tool" onPress={() => go('demo')} />
        <ListRow label="Help" icon="help-circle" onPress={() => toast.show(NOT_AVAILABLE)} />
        <ListRow label="About" icon="info" onPress={() => toast.show(NOT_AVAILABLE)} />
      </Card>
    </ScreenContainer>
  );
}
