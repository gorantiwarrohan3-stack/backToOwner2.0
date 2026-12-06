import { View } from 'react-native';
import { AppText, Button, Icon, useToast } from '@/components';
import type { SafeZone } from '@/data/repository';
import { radius, sizes, spacing, useTheme } from '@/theme';
import { openDirections } from '@/utils/directions';

export function SafeZonePreview({ zone, waiting }: { zone: SafeZone; waiting: number }) {
  const { colors } = useTheme();
  const toast = useToast();
  const waitingText = waiting === 1 ? '1 item waiting here' : `${waiting} items waiting here`;
  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
        <View
          style={{
            width: sizes.thumbMd * 0.7,
            height: sizes.thumbMd * 0.7,
            borderRadius: radius.thumb,
            backgroundColor: colors.tints.safeZone,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="shield" size={28} color={colors.brand.safeZone} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="heading">{zone.name}</AppText>
          <AppText variant="caption" muted>
            {zone.hours}
          </AppText>
          <AppText variant="caption" muted>
            {waitingText}
          </AppText>
        </View>
      </View>
      <Button
        label="Directions"
        variant="safezone"
        icon="navigation"
        onPress={async () => {
          const ok = await openDirections(zone);
          if (!ok) toast.show("Couldn't open Google Maps");
        }}
      />
    </View>
  );
}
