import { View } from 'react-native';
import { spacing, useTheme } from '@/theme';
import { AppText } from './AppText';

export interface ChatBubbleProps {
  from: 'me' | 'finder';
  text: string;
}

export function ChatBubble({ from, text }: ChatBubbleProps) {
  const { colors } = useTheme();
  const mine = from === 'me';
  return (
    <View
      accessible
      accessibilityLabel={`${mine ? 'You' : 'Finder'}: ${text}`}
      style={{
        alignSelf: mine ? 'flex-end' : 'flex-start',
        maxWidth: '82%',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: 16,
        borderBottomRightRadius: mine ? 4 : 16,
        borderBottomLeftRadius: mine ? 16 : 4,
        backgroundColor: mine ? colors.brand.crimson : colors.surface,
        borderWidth: mine ? 0 : 1,
        borderColor: colors.border,
      }}
    >
      <AppText variant="body" color={mine ? colors.onBrand : colors.text}>
        {text}
      </AppText>
    </View>
  );
}
