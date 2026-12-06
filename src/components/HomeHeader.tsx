import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import type { StatusFilter } from '@/hooks/useHomeFilters';
import { spacing } from '@/theme';
import type { Category } from '@/types';
import { Chip } from './Chip';
import { MatchBanner } from './MatchBanner';
import { SearchField } from './SearchField';

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
];
export const HOME_CATEGORIES: Category[] = ['Electronics', 'Keys', 'ID cards', 'Bottles'];

export interface HomeHeaderProps {
  /** Active pickup card, shown above the match banner. */
  pickupCard?: ReactNode;
  showBanner: boolean;
  onBannerPress: () => void;
  queryText: string;
  onQueryChange: (text: string) => void;
  status: StatusFilter;
  onStatusChange: (s: StatusFilter) => void;
  categories: Category[];
  onToggleCategory: (c: Category) => void;
  onMore: () => void;
}

/** Banner, search and the two filter rows that sit above the Home list. */
export function HomeHeader(p: HomeHeaderProps) {
  return (
    <View style={{ gap: spacing.block }}>
      {p.pickupCard}
      {p.showBanner ? <MatchBanner onPress={p.onBannerPress} /> : null}
      <SearchField value={p.queryText} onChangeText={p.onQueryChange} />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {STATUS_OPTIONS.map((o) => (
          <Chip
            key={o.value}
            label={o.label}
            selected={p.status === o.value}
            onPress={() => p.onStatusChange(o.value)}
          />
        ))}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing.sm }}
      >
        {HOME_CATEGORIES.map((c) => (
          <Chip
            key={c}
            label={c}
            variant="reason"
            selected={p.categories.includes(c)}
            onPress={() => p.onToggleCategory(c)}
          />
        ))}
        <Chip label="+ More" variant="reason" onPress={p.onMore} />
      </ScrollView>
    </View>
  );
}
