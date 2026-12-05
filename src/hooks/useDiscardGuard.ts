import { useNavigation } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useReportDraft } from '@/store/useReportDraft';
import { isDraftDirty } from '@/utils/draft';

type Action = unknown;

/** The slice of the React Navigation object this hook uses (expo-router types it loosely). */
interface GuardNavigation {
  addListener(
    type: 'beforeRemove',
    cb: (e: { preventDefault: () => void; data: { action: Action } }) => void,
  ): () => void;
  dispatch(action: Action): void;
}

/**
 * Intercepts leaving the screen (back arrow, hardware back, swipe) while the report draft
 * holds data. `discard` clears the draft and lets the original action through.
 */
export function useDiscardGuard() {
  const navigation = useNavigation() as unknown as GuardNavigation;
  const [pending, setPending] = useState<Action | null>(null);

  useEffect(
    () =>
      navigation.addListener('beforeRemove', (e) => {
        if (!isDraftDirty(useReportDraft.getState().draft)) return;
        e.preventDefault();
        setPending(e.data.action);
      }),
    [navigation],
  );

  const keep = useCallback(() => setPending(null), []);
  const discard = useCallback(() => {
    const action = pending;
    useReportDraft.getState().reset();
    setPending(null);
    if (action) navigation.dispatch(action);
  }, [navigation, pending]);

  return { visible: pending !== null, keep, discard };
}
