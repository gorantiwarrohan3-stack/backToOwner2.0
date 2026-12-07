import { View } from 'react-native';
import { spacing, useTheme } from '@/theme';
import { Button } from './Button';

export interface ReportActionBarProps {
  onFound: () => void;
  onLost: () => void;
  /** Width of the button column; the bar's border and fill still span the screen. */
  maxWidth?: number;
}

/** Pinned pair of report buttons; the heaviest controls on Home. */
export function ReportActionBar({ onFound, onLost, maxWidth }: ReportActionBarProps) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        backgroundColor: colors.bg,
        borderTopWidth: 1,
        borderTopColor: colors.border,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          gap: spacing.md,
          width: '100%',
          maxWidth,
          alignSelf: 'center',
          paddingHorizontal: spacing.screenX,
          paddingVertical: spacing.md,
        }}
      >
        <Button label="Report Found" variant="found" icon="camera" flex onPress={onFound} />
        <Button label="Report Lost" variant="lost" icon="search" flex onPress={onLost} />
      </View>
    </View>
  );
}
