import { Pressable } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Card } from './Card';

export interface MatchBannerProps {
  onPress: () => void;
}

/** Home banner: dashed teal border on a teal tint. */
export function MatchBanner({ onPress }: MatchBannerProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Possible match. Your lost AirPods, 3 clues agree. See why."
    >
      <Card dashedColor={colors.brand.found} tint={colors.tints.found} style={{ gap: 2 }}>
        <AppText variant="heading" color={colors.brand.found}>
          Possible match
        </AppText>
        <AppText variant="body">
          Your lost AirPods — 3 clues agree.{' '}
          <AppText variant="body" weight="Inter_700Bold" color={colors.brand.found}>
            See why →
          </AppText>
        </AppText>
      </Card>
    </Pressable>
  );
}
