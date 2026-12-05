import { Pressable, View } from 'react-native';
import type { Category, ItemStatus } from '@/types';
import { cardShadow, radius, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { ItemThumb } from './ItemThumb';
import { StatusTag } from './StatusTag';

export interface ItemRowProps {
  title: string;
  status: ItemStatus;
  category: Category;
  /** e.g. "Gordon Library · 2nd fl · 3h ago" */
  subtitle: string;
  /** Optional place description, shown under the subtitle. */
  note?: string;
  photoUri?: string;
  onPress?: () => void;
}

export function ItemRow({
  title,
  status,
  category,
  subtitle,
  note,
  photoUri,
  onPress,
}: ItemRowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${status === 'found' ? 'Found' : 'Lost'}: ${title}. ${subtitle}${note ? `. ${note}` : ''}`}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          padding: spacing.md,
          minHeight: 48,
          borderRadius: radius.card,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: pressed ? colors.surfaceMuted : colors.surface,
        },
        cardShadow,
      ]}
    >
      <ItemThumb category={category} photoUri={photoUri} />
      <View style={{ flex: 1, gap: 2 }}>
        <StatusTag status={status} />
        <AppText variant="heading">{title}</AppText>
        <AppText variant="caption" muted>
          {subtitle}
        </AppText>
        {note ? (
          <AppText variant="caption" muted>
            {note}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}
