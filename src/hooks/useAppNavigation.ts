import { router } from 'expo-router';
import { useCallback } from 'react';
import { useToast } from '@/components/Toast';
import { useReportDraft } from '@/store/useReportDraft';

/**
 * Targets that later phases will build. Until a route file exists the helper shows a
 * toast instead of pushing an unmatched route. Flip `built` to true when the route lands.
 */
const TARGETS = {
  reportChoice: { path: '/report-choice', built: true, phase: 1 },
  reportFound: { path: '/report/found/photo', built: true, phase: 2 },
  reportLost: { path: '/report/lost/photo', built: true, phase: 2 },
  match: { path: '/match', built: false, phase: 4 },
  item: { path: '/item', built: false, phase: 5 },
  menu: { path: '/menu', built: false, phase: 5 },
} as const;

export type NavTarget = keyof typeof TARGETS;

export function useAppNavigation(): (target: NavTarget, id?: string) => void {
  const toast = useToast();
  return useCallback(
    (target, id) => {
      const t = TARGETS[target];
      if (!t.built) {
        toast.show(`Coming in Phase ${t.phase}`);
        return;
      }
      if (target === 'reportFound') useReportDraft.getState().start('found');
      if (target === 'reportLost') useReportDraft.getState().start('lost');
      router.push((id ? `${t.path}/${id}` : t.path) as never);
    },
    [toast],
  );
}
