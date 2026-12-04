import { View } from 'react-native';
import { spacing, useTheme } from '@/theme';
import { Button } from './Button';

export interface ReportActionBarProps {
  onFound: () => void;
  onLost: () => void;
}

/** Pinned pair of report buttons; the heaviest controls on Home. */
export function ReportActionBar({ onFound, onLost }: ReportActionBarProps) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: spacing.md,
        paddingHorizontal: spacing.screenX,
        paddingVertical: spacing.md,
        backgroundColor: colors.bg,
        borderTopWidth: 1,
        borderTopColor: colors.border,
      }}
    >
      <Button label="Report Found" variant="found" icon="camera" flex onPress={onFound} />
      <Button label="Report Lost" variant="lost" icon="search" flex onPress={onLost} />
    </View>
  );
}
