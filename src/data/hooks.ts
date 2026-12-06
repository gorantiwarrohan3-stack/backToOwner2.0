import { useCallback, useEffect, useState } from 'react';
import type { ChatThread, Item, ItemFilter, Match } from '@/types';
import { repository } from './repository';

export interface Query<T> {
  data: T | undefined;
  loading: boolean;
}

/**
 * Runs `fetcher` (must be referentially stable, e.g. from useCallback) and re-runs it
 * whenever repository data changes.
 */
export function useRepoQuery<T>(fetcher: () => Promise<T>): Query<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const result = await fetcher();
        if (alive) setData(result);
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    const unsubscribe = repository.subscribe(load);
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [fetcher]);

  return { data, loading };
}

export function useItemList(filter?: ItemFilter): Query<Item[]> {
  const key = JSON.stringify(filter ?? {});
  const fetcher = useCallback(() => repository.listItems(JSON.parse(key) as ItemFilter), [key]);
  return useRepoQuery(fetcher);
}

export function useMatchList(): Query<Match[]> {
  const fetcher = useCallback(() => repository.listMatches(), []);
  return useRepoQuery(fetcher);
}

export function useMatch(id: string): Query<Match | undefined> {
  const fetcher = useCallback(() => repository.getMatch(id), [id]);
  return useRepoQuery(fetcher);
}

export interface MatchDetail {
  match: Match;
  lost?: Item;
  found?: Item;
}

/** A match with both of its reports. `data` is undefined when the id is unknown. */
export function useMatchDetail(id: string | undefined): Query<MatchDetail | undefined> {
  const fetcher = useCallback(async () => {
    const match = id ? await repository.getMatch(id) : undefined;
    if (!match) return undefined;
    const [lost, found] = await Promise.all([
      repository.getItem(match.lostItemId),
      repository.getItem(match.foundItemId),
    ]);
    return { match, lost, found };
  }, [id]);
  return useRepoQuery(fetcher);
}

export function useThreads(): Query<ChatThread[]> {
  const fetcher = useCallback(() => repository.listThreads(), []);
  return useRepoQuery(fetcher);
}

export function useItem(id: string | undefined): Query<Item | undefined> {
  const fetcher = useCallback(
    () => (id ? repository.getItem(id) : Promise.resolve(undefined)),
    [id],
  );
  return useRepoQuery(fetcher);
}
