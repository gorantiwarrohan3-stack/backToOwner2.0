import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Icon, PickerSheet, RadioRow } from '@/components';
import { getSafeZone, safeZoneChoices } from '@/data/repository';
import { suggestedSafeZoneId } from '@/utils/safeZone';
import { useReportDraft } from '@/store/useReportDraft';
import { sizes, spacing, useTheme } from '@/theme';

/** Found only: "Where is it now?" (with me / Safe Zone desk / left in place). */
export function CustodySection() {
  const { colors } = useTheme();
  const draft = useReportDraft((s) => s.draft);
  const { buildingId, pin } = draft;
  const custody = useReportDraft((s) => s.draft.custody);
  const chosenId = useReportDraft((s) => s.draft.safeZoneId);
  const setCustody = useReportDraft((s) => s.setCustody);
  const setSafeZone = useReportDraft((s) => s.setSafeZone);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Selected: draft.safeZoneId. Not selected yet: the suggestion (picked by hand, else nearest).
  const zone = getSafeZone(chosenId) ?? getSafeZone(suggestedSafeZoneId(draft));
  const choices = safeZoneChoices({ buildingId, pin });
  const labelFor = (c: (typeof choices)[number], i: number) =>
    `${c.zone.name} · ${c.zone.hours} · ${c.minutes} min walk${i === 0 ? ' · Nearest' : ''}`;
  const labels = choices.map(labelFor);
  const selectedLabel = labels[choices.findIndex((c) => c.zone.id === zone?.id)];

  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="label" muted accessibilityRole="header">
        Where is it now?
      </AppText>
      <RadioRow
        label="With me"
        selected={custody === 'with_finder'}
        onPress={() => setCustody('with_finder')}
      />
      {zone ? (
        <RadioRow
          label={`Handed to ${zone.name}`}
          sub="Safe Zone — owner picks up there"
          accent={colors.safeZoneText}
          selected={custody === 'safe_zone'}
          onPress={() => setCustody('safe_zone')}
          trailing={<Icon name="shield" size={18} color={colors.safeZoneText} />}
          footer={
            <Pressable
              onPress={() => setPickerOpen(true)}
              accessibilityRole="link"
              accessibilityLabel="Change desk"
              hitSlop={8}
              style={{ minHeight: sizes.touch, justifyContent: 'center', alignSelf: 'flex-start' }}
            >
              <AppText variant="body" color={colors.safeZoneText} weight="Inter_700Bold">
                Change desk
              </AppText>
            </Pressable>
          }
        />
      ) : null}
      <RadioRow
        label="Left where I found it"
        selected={custody === 'left_in_place'}
        onPress={() => setCustody('left_in_place')}
      />
      <PickerSheet
        visible={pickerOpen}
        title="Choose a desk"
        options={labels}
        selected={selectedLabel}
        onSelect={(label) => {
          const picked = choices[labels.indexOf(label)];
          if (picked) setSafeZone(picked.zone.id);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </View>
  );
}
