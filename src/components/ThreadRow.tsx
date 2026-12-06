import { Pressable, View } from 'react-native';
import { cardShadow, radius, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Avatar } from './Avatar';

export interface ThreadRowProps {
  itemTitle: string;
  lastMessage: string;
  /** e.g. "2h ago". */
  timeLabel: string;
  unread: boolean;
  onPress: () => void;
}

/** One Chats tab row: avatar, finder name, item, last message, time, unread dot. */
export function ThreadRow({ itemTitle, lastMessage, timeLabel, unread, onPress }: ThreadRowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Chat with finder, WPI verified. ${itemTitle}. ${lastMessage}. ${timeLabel}.${unread ? ' Unread.' : ''}`}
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
      <Avatar />
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="heading">Finder · WPI verified ✓</AppText>
        <AppText variant="caption" color={colors.brand.found}>
          {itemTitle}
        </AppText>
        <AppText variant="body" muted numberOfLines={2}>
          {lastMessage}
        </AppText>
      </View>
      <View style={{ alignItems: 'flex-end', gap: spacing.sm }}>
        <AppText variant="caption" muted>
          {timeLabel}
        </AppText>
        {unread ? (
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: colors.brand.crimson,
            }}
          />
        ) : null}
      </View>
    </Pressable>
  );
}
