import { Pressable, View } from 'react-native';
import { Button, Icon, InfoBox } from '@/components';
import { radius, sizes, spacing, useTheme } from '@/theme';
import type { LocationPermission } from '@/hooks/useUserLocation';

export interface LocationNoteProps {
  status: LocationPermission;
  onTurnOn: () => void;
  onDismiss: () => void;
}

/** Rationale before the first prompt; dismissible note after a denial. Hidden once granted. */
export function LocationNote({ status, onTurnOn, onDismiss }: LocationNoteProps) {
  const { colors } = useTheme();
  if (status === 'granted') return null;
  const asking = status === 'unknown';
  return (
    <View
      style={{
        marginHorizontal: spacing.screenX,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.sm,
        backgroundColor: colors.surface,
        borderRadius: radius.card,
      }}
    >
      <View style={{ flex: 1, gap: spacing.sm }}>
        <InfoBox icon="info">
          {asking
            ? "We use your location only to show what's near you."
            : "Turn on location to see what's near you."}
        </InfoBox>
        {asking ? <Button label="Turn on location" variant="outline" onPress={onTurnOn} /> : null}
      </View>
      <Pressable
        onPress={onDismiss}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        style={{
          width: sizes.touch,
          height: sizes.touch,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="x" size={18} />
      </Pressable>
    </View>
  );
}
