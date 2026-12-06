import { router } from 'expo-router';
import { useCallback } from 'react';
import { useToast } from '@/components/Toast';
import { useReportDraft } from '@/store/useReportDraft';

type IdMode = 'none' | 'segment' | 'query';

interface Target {
  path: string;
  built: boolean;
  /** Toast text while the route is not built. */
  pending?: string;
  /** Needs an id: appended as a path segment, as `?id=`, or not used. */
  id: IdMode;
}

/**
 * Targets that later phases will build. Until a route file exists the helper shows a
 * toast instead of pushing an unmatched route. Flip `built` to true when the route lands.
 */
const TARGETS = {
  reportChoice: { path: '/report-choice', built: true, id: 'none' },
  reportFound: { path: '/report/found/photo', built: true, id: 'none' },
  reportLost: { path: '/report/lost/photo', built: true, id: 'none' },
  match: { path: '/match', built: true, id: 'segment' },
  matchAlert: { path: '/match/alert', built: true, id: 'none' },
  matchHow: { path: '/match/how-it-works', built: true, id: 'query' },
  matchNotMine: { path: '/match/not-mine', built: true, id: 'query' },
  matchAskFinder: { path: '/match/ask-finder', built: true, id: 'query' },
  matchOwnerCheck: { path: '/match/owner-check', built: true, id: 'query' },
  matchChat: { path: '/match/chat', built: true, id: 'segment' },
  matchPickupSpot: { path: '/match/pickup-spot', built: true, id: 'query' },
  matchPickupSet: { path: '/match/pickup-set', built: true, id: 'query' },
  matchReunited: { path: '/match/reunited', built: true, id: 'query' },
  item: { path: '/item', built: false, pending: 'Coming in Phase 5', id: 'segment' },
  menu: { path: '/menu', built: false, pending: 'Coming in Phase 5', id: 'none' },
} as const satisfies Record<string, Target>;

export type NavTarget = keyof typeof TARGETS;

/** Route for a target, or undefined when it needs an id that was not given. */
export function hrefFor(target: NavTarget, id?: string): string | undefined {
  const t: Target = TARGETS[target];
  if (t.id === 'none') return t.path;
  if (!id) return undefined;
  return t.id === 'segment' ? `${t.path}/${id}` : `${t.path}?id=${encodeURIComponent(id)}`;
}

export function useAppNavigation(): (target: NavTarget, id?: string) => void {
  const toast = useToast();
  return useCallback(
    (target, id) => {
      const t: Target = TARGETS[target];
      if (!t.built) {
        toast.show(t.pending ?? 'Coming soon');
        return;
      }
      const href = hrefFor(target, id);
      if (!href) {
        toast.show('Nothing to show right now');
        return;
      }
      if (target === 'reportFound') useReportDraft.getState().start('found');
      if (target === 'reportLost') useReportDraft.getState().start('lost');
      router.push(href as never);
    },
    [toast],
  );
}
