import { ScrollView, View } from 'react-native';
import { Chip } from '@/components';
import { spacing } from '@/theme';
import type { Category } from '@/types';
import type { MapStatusFilter } from '@/utils/mapPins';

const STATUSES: { key: MapStatusFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'lost', label: 'Lost' },
  { key: 'found', label: 'Found' },
  { key: 'safezones', label: 'Safe Zones' },
];

const CATEGORIES: Category[] = ['Electronics', 'Keys', 'ID cards', 'Bottles'];

export interface MapFilterBarProps {
  status: MapStatusFilter;
  category?: Category;
  onStatus: (s: MapStatusFilter) => void;
  onCategory: (c: Category) => void;
}

const rowStyle = { paddingHorizontal: spacing.screenX, gap: spacing.sm } as const;

/** Floating chips: status row, then category row (hidden for Safe Zones). 2 taps to "Found electronics". */
export function MapFilterBar({ status, category, onStatus, onCategory }: MapFilterBarProps) {
  return (
    <View style={{ gap: spacing.sm }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={rowStyle}
        keyboardShouldPersistTaps="handled"
      >
        {STATUSES.map((s) => (
          <Chip
            key={s.key}
            label={s.label}
            selected={status === s.key}
            onPress={() => onStatus(s.key)}
          />
        ))}
      </ScrollView>
      {status === 'safezones' ? null : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={rowStyle}
          keyboardShouldPersistTaps="handled"
        >
          {CATEGORIES.map((c) => (
            <Chip key={c} label={c} selected={category === c} onPress={() => onCategory(c)} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}
