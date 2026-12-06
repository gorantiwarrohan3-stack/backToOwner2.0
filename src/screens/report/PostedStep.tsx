import { router, Stack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, View } from 'react-native';
import { AppText, Button, Icon, ScreenContainer, TopBar } from '@/components';
import { useItem } from '@/data/hooks';
import { repository } from '@/data/repository';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { useReportDraft } from '@/store/useReportDraft';
import { sizes, spacing, useTheme } from '@/theme';
import type { ItemStatus, MatchCheckResult } from '@/types';
import { MatchCheckCard } from './MatchCheckCard';
import { reportCopy } from './reportCopy';

const goHome = () => router.dismissTo('/');

export function PostedStep({ status, id }: { status: ItemStatus; id?: string }) {
  const { colors } = useTheme();
  const go = useAppNavigation();
  const { data: item, loading } = useItem(id);
  const [result, setResult] = useState<MatchCheckResult | null | undefined>(undefined);
  const checked = useRef(false);
  const copy = reportCopy[status];
  const found = status === 'found';

  // The item is stored, so the draft can be cleared now.
  useEffect(() => {
    useReportDraft.getState().reset();
  }, []);

  // Back from Posted goes Home (PRD section 6).
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goHome();
      return true;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!item || !found || checked.current) return;
    checked.current = true;
    let alive = true;
    repository
      .runMatchCheck(item)
      .then((r) => alive && setResult(r))
      .catch(() => alive && setResult(null));
    return () => {
      alive = false;
    };
  }, [item, found]);

  const atDesk = item?.custody === 'safe_zone';

  return (
    <ScreenContainer
      scroll
      header={<TopBar title="Posted" />}
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button
            label="View my post"
            variant="outline"
            disabled={!item}
            onPress={() => item && go('item', item.id)}
          />
          <Button label="Done" onPress={goHome} />
        </View>
      }
    >
      <Stack.Screen options={{ gestureEnabled: false }} />
      <View
        style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg }}
      >
        <Icon name="check-circle" size={sizes.thumbMd * 0.7} color={colors.foundText} />
        <AppText variant="display" style={{ textAlign: 'center' }} accessibilityRole="header">
          {copy.postedTitle}
        </AppText>
        {copy.postedBody ? (
          <AppText variant="body" muted style={{ textAlign: 'center' }}>
            {copy.postedBody}
          </AppText>
        ) : null}
        {loading ? <ActivityIndicator color={colors.brand.crimson} /> : null}
        {found && item ? <MatchCheckCard result={result} /> : null}
        {found && item ? (
          <AppText variant="caption" muted style={{ textAlign: 'center' }}>
            {atDesk
              ? 'Nothing else to do. The desk keeps the item.'
              : "We'll tell you when someone claims it."}
          </AppText>
        ) : null}
      </View>
    </ScreenContainer>
  );
}
