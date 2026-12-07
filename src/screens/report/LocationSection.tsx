import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Chip, FieldRow, InfoBox, PickerSheet } from '@/components';
import { PINNED_LOCATION, getBuilding, listBuildings } from '@/data/repository';
import type { DetectStatus } from '@/hooks/useDetectBuilding';
import { useReportDraft } from '@/store/useReportDraft';
import { spacing } from '@/theme';

/** Building row (auto-detected or picked), permission hint, and floor / area chips. */
export function LocationSection({ status }: { status: DetectStatus }) {
  const draft = useReportDraft((s) => s.draft);
  const patch = useReportDraft((s) => s.patch);
  const setBuilding = useReportDraft((s) => s.setBuilding);
  const [pickerOpen, setPickerOpen] = useState(false);

  const building = getBuilding(draft.buildingId);
  const locationOff =
    status === 'denied' || status === 'unavailable' || status === 'outside-campus';
  const rowLabel = building
    ? `${building.name}${draft.locationFromGps ? ' (from GPS)' : ''}`
    : draft.pin
      ? PINNED_LOCATION
      : status === 'detecting'
        ? 'Finding your building…'
        : 'Choose a building';

  return (
    <>
      <FieldRow
        label={rowLabel}
        leadingIcon="map-pin"
        onPress={() => setPickerOpen(true)}
        accessibilityLabel={`Building: ${rowLabel}`}
      />
      {status === 'detecting' && !building ? (
        <AppText variant="caption" muted>
          We use your location only to fill in the building name.
        </AppText>
      ) : null}
      {!building && !draft.pin && locationOff ? (
        <InfoBox icon="info">Turn on location to auto-fill this, or pick a building.</InfoBox>
      ) : null}

      {building ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="label" muted accessibilityRole="header">
            Floor / area
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {building.floors.map((f) => (
              <Chip
                key={f}
                label={f}
                selected={draft.floor === f}
                onPress={() => patch({ floor: f })}
              />
            ))}
          </View>
        </View>
      ) : null}

      <PickerSheet
        visible={pickerOpen}
        title="Choose a building"
        options={listBuildings().map((b) => b.name)}
        selected={building?.name}
        onSelect={(name) => {
          const picked = listBuildings().find((b) => b.name === name);
          if (picked) setBuilding(picked.id, false);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </>
  );
}
