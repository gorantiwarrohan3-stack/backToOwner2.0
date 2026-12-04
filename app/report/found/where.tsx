import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import {
  AppText,
  Button,
  Chip,
  FieldRow,
  Icon,
  InfoBox,
  MapPlaceholderBox,
  PickerSheet,
  RadioRow,
  ScreenContainer,
  StepBar,
  TopBar,
  useToast,
} from '@/components';
import { useDetectBuilding } from '@/hooks/useDetectBuilding';
import { getBuilding, listBuildings, safeZoneForBuilding } from '@/data/repository';
import { useReportDraft } from '@/store/useReportDraft';
import { radius, spacing, typography, useTheme } from '@/theme';

export default function FoundWhereScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const draft = useReportDraft((s) => s.draft);
  const { patch, setBuilding, setCustody } = useReportDraft.getState();
  const [pickerOpen, setPickerOpen] = useState(false);

  // Skip auto-detect if the user already has a building (e.g. came back from Review).
  const status = useDetectBuilding((b) => setBuilding(b.id, true), !!draft.buildingId);

  const building = getBuilding(draft.buildingId);
  const zone = safeZoneForBuilding(draft.buildingId);
  const locationOff =
    status === 'denied' || status === 'unavailable' || status === 'outside-campus';
  const showHint = !building && locationOff;
  const rowLabel = building
    ? `${building.name}${draft.locationFromGps ? ' (from GPS)' : ''}`
    : status === 'detecting'
      ? 'Finding your building…'
      : 'Choose a building';

  return (
    <ScreenContainer
      scroll
      footer={
        <Button
          label="Review"
          disabled={!building}
          onPress={() => toast.show('Review is coming in Part B')}
        />
      }
    >
      <TopBar
        title="Found item"
        subtitle="3 of 3"
        leftIcon="arrow-left"
        onLeftPress={() => router.back()}
      />
      <StepBar done={3} />
      <MapPlaceholderBox />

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
      {showHint ? (
        <InfoBox icon="info">Turn on location to auto-fill this, or pick a building.</InfoBox>
      ) : null}

      {building ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="label" muted>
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

      <View style={{ gap: spacing.sm }}>
        <AppText variant="label" muted>
          Describe the place (optional)
        </AppText>
        <TextInput
          value={draft.placeNote}
          onChangeText={(placeNote) => patch({ placeNote })}
          placeholder="e.g., near the big windows on the 2nd floor"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Describe the place, optional"
          style={[
            typography.body,
            {
              color: colors.text,
              minHeight: 48,
              paddingHorizontal: spacing.md,
              borderRadius: radius.button,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
            },
          ]}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="label" muted>
          Where is it now?
        </AppText>
        <RadioRow
          label="With me"
          selected={draft.custody === 'with_finder'}
          onPress={() => setCustody('with_finder')}
        />
        {zone ? (
          <RadioRow
            label={`Handed to ${zone.name}`}
            sub="Safe Zone — owner picks up there"
            accent={colors.brand.safeZone}
            selected={draft.custody === 'safe_zone'}
            onPress={() => setCustody('safe_zone')}
            trailing={<Icon name="shield" size={18} color={colors.brand.safeZone} />}
          />
        ) : null}
        <RadioRow
          label="Left where I found it"
          selected={draft.custody === 'left_in_place'}
          onPress={() => setCustody('left_in_place')}
        />
      </View>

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
    </ScreenContainer>
  );
}
