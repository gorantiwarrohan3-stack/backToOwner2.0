import { useEffect, useMemo, useState } from 'react';
import type { Category, ItemFilter, ItemStatus } from '@/types';

export type StatusFilter = ItemStatus | 'all';

export function useHomeFilters() {
  const [status, setStatus] = useState<StatusFilter>('all');
  const [categories, setCategories] = useState<Category[]>([]);
  const [queryText, setQueryText] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setQuery(queryText), 200);
    return () => clearTimeout(t);
  }, [queryText]);

  const toggleCategory = (c: Category) =>
    setCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const filter = useMemo<ItemFilter>(
    () => ({ status, categories, query }),
    [status, categories, query],
  );

  return { status, setStatus, categories, toggleCategory, queryText, setQueryText, filter };
}
