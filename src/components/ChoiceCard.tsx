import { Pressable, View } from 'react-native';
import { cardShadow, radius, sizes, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface ChoiceCardProps {
  tone: 'found' | 'lost';
  icon: IconName;
  title: string;
  subtitle: string;
  onPress: () => void;
}

/** Large report-choice card. Teal accent = found, amber accent = lost. */
export function ChoiceCard({ tone, icon, title, subtitle, onPress }: ChoiceCardProps) {
  const { colors } = useTheme();
  const accent = tone === 'found' ? colors.brand.found : colors.brand.lost;
  const tint = tone === 'found' ? colors.tints.found : colors.tints.lost;
  const iconColor = tone === 'found' ? colors.brand.found : colors.brand.lostText;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.lg,
          padding: spacing.lg,
          minHeight: sizes.touch * 2,
          borderRadius: radius.card,
          borderWidth: 2,
          borderColor: accent,
          backgroundColor: pressed ? tint : colors.surface,
        },
        cardShadow,
      ]}
    >
      <View
        style={{
          width: sizes.touch + spacing.md,
          height: sizes.touch + spacing.md,
          borderRadius: radius.pill,
          backgroundColor: tint,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={28} color={iconColor} />
      </View>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <AppText variant="title">{title}</AppText>
        <AppText variant="body" muted>
          {subtitle}
        </AppText>
      </View>
    </Pressable>
  );
}
