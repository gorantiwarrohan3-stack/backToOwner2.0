import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Chip, PickerSheet } from '@/components';
import { useReportDraft } from '@/store/useReportDraft';
import { spacing } from '@/theme';
import { LOST_WHEN_CHIPS, LOST_WHEN_PICK } from './reportCopy';

/** Lost only: "About when?" chip row (replaces "Where is it now?"). */
export function LostWhenSection() {
  const lostWhen = useReportDraft((s) => s.draft.lostWhen);
  const patch = useReportDraft((s) => s.patch);
  const [pickerOpen, setPickerOpen] = useState(false);
  const isCustom = !!lostWhen && !(LOST_WHEN_CHIPS as readonly string[]).includes(lostWhen);
  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="label" muted accessibilityRole="header">
        About when?
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {LOST_WHEN_CHIPS.map((w) => (
          <Chip
            key={w}
            label={w}
            selected={lostWhen === w}
            onPress={() => patch({ lostWhen: lostWhen === w ? undefined : w })}
          />
        ))}
        <Chip
          label={isCustom ? lostWhen : 'Pick…'}
          selected={isCustom}
          onPress={() => setPickerOpen(true)}
          accessibilityLabel={isCustom ? `Picked time: ${lostWhen}` : 'Pick a time'}
        />
      </View>
      <PickerSheet
        visible={pickerOpen}
        title="About when?"
        options={LOST_WHEN_PICK}
        selected={isCustom ? lostWhen : undefined}
        onSelect={(v) => {
          patch({ lostWhen: v });
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </View>
  );
}
