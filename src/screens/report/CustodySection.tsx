import { View } from 'react-native';
import { AppText, Icon, RadioRow } from '@/components';
import { safeZoneForBuilding } from '@/data/repository';
import { useReportDraft } from '@/store/useReportDraft';
import { spacing, useTheme } from '@/theme';

/** Found only: "Where is it now?" (with me / Safe Zone desk / left in place). */
export function CustodySection() {
  const { colors } = useTheme();
  const buildingId = useReportDraft((s) => s.draft.buildingId);
  const custody = useReportDraft((s) => s.draft.custody);
  const setCustody = useReportDraft((s) => s.setCustody);
  const zone = safeZoneForBuilding(buildingId);
  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="label" muted>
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
          accent={colors.brand.safeZone}
          selected={custody === 'safe_zone'}
          onPress={() => setCustody('safe_zone')}
          trailing={<Icon name="shield" size={18} color={colors.brand.safeZone} />}
        />
      ) : null}
      <RadioRow
        label="Left where I found it"
        selected={custody === 'left_in_place'}
        onPress={() => setCustody('left_in_place')}
      />
    </View>
  );
}
