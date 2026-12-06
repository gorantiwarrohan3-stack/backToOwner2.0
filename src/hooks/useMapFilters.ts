import { useCallback, useMemo, useState } from 'react';
import type { Category } from '@/types';
import type { MapFilter, MapStatusFilter } from '@/utils/mapPins';

/** Map tab filter state. Filtering happens in memory, so the map never remounts. */
export function useMapFilters() {
  const [status, setStatus] = useState<MapStatusFilter>('all');
  const [category, setCategory] = useState<Category | undefined>(undefined);

  const toggleCategory = useCallback(
    (c: Category) => setCategory((prev) => (prev === c ? undefined : c)),
    [],
  );

  const filter = useMemo<MapFilter>(() => ({ status, category }), [status, category]);
  return { filter, status, category, setStatus, toggleCategory };
}
