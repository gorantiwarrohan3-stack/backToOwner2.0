import { router } from 'expo-router';
import { AppText, Button, MapPlaceholderBox, ScreenContainer, StepBar, TopBar } from '@/components';
import { getBuilding } from '@/data/repository';
import { useDetectBuilding } from '@/hooks/useDetectBuilding';
import { useReportDraft } from '@/store/useReportDraft';
import type { ItemStatus } from '@/types';
import { CustodySection } from './CustodySection';
import { LocationSection } from './LocationSection';
import { LostWhenSection } from './LostWhenSection';
import { PlaceNoteInput } from './PlaceNoteInput';
import { reportCopy, reportPath } from './reportCopy';

export function WhereStep({ status: kind }: { status: ItemStatus }) {
  const buildingId = useReportDraft((s) => s.draft.buildingId);
  const setBuilding = useReportDraft((s) => s.setBuilding);
  const copy = reportCopy[kind];

  // Skip auto-detect if the user already has a building (e.g. came back from Review).
  const status = useDetectBuilding((b) => setBuilding(b.id, true), !!buildingId);

  return (
    <ScreenContainer
      scroll
      footer={
        <Button
          label="Review"
          disabled={!getBuilding(buildingId)}
          onPress={() => router.push(reportPath(kind, 'review') as never)}
        />
      }
    >
      <TopBar
        title={copy.title}
        subtitle="3 of 3"
        leftIcon="arrow-left"
        onLeftPress={() => router.back()}
      />
      <StepBar done={3} />
      {copy.whereHeading ? <AppText variant="display">{copy.whereHeading}</AppText> : null}
      <MapPlaceholderBox />
      <LocationSection status={status} />
      <PlaceNoteInput />
      {kind === 'found' ? <CustodySection /> : <LostWhenSection />}
    </ScreenContainer>
  );
}
