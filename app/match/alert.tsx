import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Icon, useToast } from '@/components';
import { useMatch } from '@/data/hooks';
import { DEMO_MATCH_ID } from '@/data/repository';
import { hrefFor } from '@/hooks/useAppNavigation';
import { radius, sizes, spacing, useTheme } from '@/theme';
import { isAlertActive, clueSummary } from '@/utils/match';
import { formatClock, formatLockDate } from '@/utils/time';

/** T2-1: simulated phone lock screen with one match notification. */
export default function MatchAlertScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { data: match } = useMatch(DEMO_MATCH_ID);
  const [now, setNow] = useState(() => Date.now());
  const g = colors.gradients.lockScreen;

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);

  const open = () => {
    if (!isAlertActive(match)) {
      toast.show('This match was already handled. Reset demo data to try again.');
      return;
    }
    router.replace(hrefFor('match', DEMO_MATCH_ID) as never);
  };

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const body = match ? `${clueSummary(match)}. Tap to see why.` : 'Tap to see why.';

  return (
    <LinearGradient colors={g.colors} start={g.start} end={g.end} style={{ flex: 1 }}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'space-between',
          gap: spacing.lg,
          paddingTop: insets.top + spacing.xl,
          paddingBottom: insets.bottom + spacing.xl,
          paddingLeft: insets.left + spacing.lg,
          paddingRight: insets.right + spacing.lg,
        }}
      >
        <View accessible accessibilityLabel={`${formatClock(now)}, ${formatLockDate(now)}`}>
          <AppText
            variant="display"
            color={colors.lockScreenText}
            style={{ textAlign: 'center', fontSize: 52, lineHeight: 60, fontWeight: '300' }}
          >
            {formatClock(now)}
          </AppText>
          <AppText variant="body" color={colors.lockScreenDim} style={{ textAlign: 'center' }}>
            {formatLockDate(now)}
          </AppText>
        </View>

        <Pressable
          onPress={open}
          accessibilityRole="button"
          accessibilityLabel={`BackToOwner, now. Possible match for your lost AirPods. ${body}`}
          accessibilityHint="Opens the match details"
          style={{
            backgroundColor: colors.lockScreenCard,
            borderRadius: radius.card + 2,
            padding: spacing.md + 2,
            gap: spacing.xs,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText variant="caption" color={colors.lockScreenDim}>
              BackToOwner
            </AppText>
            <AppText variant="caption" color={colors.lockScreenDim}>
              now
            </AppText>
          </View>
          <AppText variant="heading" color={colors.lockScreenText}>
            Possible match for your lost AirPods
          </AppText>
          <AppText variant="body" color={colors.lockScreenText}>
            {body}
          </AppText>
        </Pressable>

        <AppText variant="caption" color={colors.lockScreenDim} style={{ textAlign: 'center' }}>
          ↑ Tap the notification
        </AppText>
      </ScrollView>
      <Pressable
        onPress={leave}
        accessibilityRole="button"
        accessibilityLabel="Close"
        hitSlop={8}
        style={{
          position: 'absolute',
          top: insets.top + spacing.sm,
          right: insets.right + spacing.md,
          width: sizes.touch,
          height: sizes.touch,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="x" size={22} color={colors.lockScreenText} />
      </Pressable>
    </LinearGradient>
  );
}
