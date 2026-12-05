import { ActivityIndicator } from 'react-native';
import { AppText, Card } from '@/components';
import { useTheme } from '@/theme';
import type { MatchCheckResult } from '@/types';

export interface MatchCheckCardProps {
  /** undefined while the check runs. */
  result: MatchCheckResult | null | undefined;
}

/** T1-6 card: "CHECKING LOST REPORTS…" until the mock match check returns. */
export function MatchCheckCard({ result }: MatchCheckCardProps) {
  const { colors } = useTheme();
  return (
    <Card style={{ width: '100%' }}>
      <AppText variant="label" muted accessibilityLiveRegion="polite">
        CHECKING LOST REPORTS…
      </AppText>
      {result === undefined ? (
        <ActivityIndicator
          color={colors.brand.crimson}
          accessibilityLabel="Checking lost reports"
          style={{ alignSelf: 'flex-start' }}
        />
      ) : result === null ? (
        <AppText variant="body">{"We'll keep checking and tell you if someone matches."}</AppText>
      ) : result.possibleOwners > 0 ? (
        <AppText variant="body">
          {`Compared with ${result.compared} open lost reports. `}
          <AppText variant="body" weight="Inter_700Bold">
            {`${result.possibleOwners} possible owner${result.possibleOwners === 1 ? '' : 's'}`}
          </AppText>
          {" — we've alerted them. You'll get a chat request after they answer your owner check."}
        </AppText>
      ) : (
        <AppText variant="body">
          {`Compared with ${result.compared} open lost reports. No possible owner yet — we'll keep watching.`}
        </AppText>
      )}
    </Card>
  );
}
