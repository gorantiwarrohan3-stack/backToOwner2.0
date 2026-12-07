import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BuildingMiniMap } from '@/components/BuildingMiniMap';
import { LocationPickerModal } from '@/components/LocationPickerModal';
import { AppText, Button, ScreenContainer, StepBar, TopBar, HomeButton } from '@/components';
import { getBuilding } from '@/data/repository';
import { useDetectBuilding } from '@/hooks/useDetectBuilding';
import { useReportDraft } from '@/store/useReportDraft';
import { spacing } from '@/theme';
import type { ItemStatus } from '@/types';
import { CustodySection } from './CustodySection';
import { LocationSection } from './LocationSection';
import { LostWhenSection } from './LostWhenSection';
import { PlaceNoteInput } from './PlaceNoteInput';
import { reportCopy, reportPath } from './reportCopy';

export function WhereStep({ status: kind }: { status: ItemStatus }) {
  const buildingId = useReportDraft((s) => s.draft.buildingId);
  const pin = useReportDraft((s) => s.draft.pin);
  const setBuilding = useReportDraft((s) => s.setBuilding);
  const setPin = useReportDraft((s) => s.setPin);
  const [pickerOpen, setPickerOpen] = useState(false);
  const copy = reportCopy[kind];

  // Skip auto-detect if the user already has a building (e.g. came back from Review).
  const status = useDetectBuilding((b) => setBuilding(b.id, true), !!buildingId || !!pin);

  return (
    <ScreenContainer
      scroll
      keyboardAvoiding
      footer={
        <Button
          label="Review"
          disabled={!getBuilding(buildingId) && !pin}
          onPress={() => router.push(reportPath(kind, 'review') as never)}
        />
      }
      header={
        <View style={{ gap: spacing.block }}>
          <TopBar
            title={copy.title}
            subtitle="3 of 3"
            leftIcon="arrow-left"
            onLeftPress={() => router.back()}
            right={<HomeButton guardReportDraft />}
          />
          <StepBar done={3} />
        </View>
      }
    >
      {copy.whereHeading ? (
        <AppText variant="display" accessibilityRole="header">
          {copy.whereHeading}
        </AppText>
      ) : null}
      <BuildingMiniMap
        pin={pin}
        onExpand={() => setPickerOpen(true)}
        selectedBuildingId={buildingId}
        showsUserLocation={status === 'found' || status === 'outside-campus'}
        onSelectBuilding={(id) => setBuilding(id, false)}
      />
      <LocationPickerModal
        visible={pickerOpen}
        buildingId={buildingId}
        pin={pin}
        showsUserLocation={status === 'found' || status === 'outside-campus'}
        onClose={() => setPickerOpen(false)}
        onSelectBuilding={(id) => setBuilding(id, false)}
        onDropPin={setPin}
      />
      <LocationSection status={status} />
      <PlaceNoteInput />
      {kind === 'found' ? <CustodySection /> : <LostWhenSection />}
    </ScreenContainer>
  );
}
