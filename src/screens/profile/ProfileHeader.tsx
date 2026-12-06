import { View } from 'react-native';
import { AppText, Avatar, Card, Icon } from '@/components';
import { radius, spacing, useTheme } from '@/theme';

/** Initials avatar, name, mock email and the WPI-verified badge. */
export function ProfileHeader() {
  const { colors } = useTheme();
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <Avatar initials="WS" size={64} />
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="title">WPI Student</AppText>
        <AppText variant="caption" muted>
          student@wpi.edu
        </AppText>
        <View
          accessible
          accessibilityLabel="WPI verified"
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'flex-start',
            gap: spacing.xs,
            marginTop: spacing.xs,
            paddingHorizontal: spacing.sm,
            paddingVertical: 2,
            borderRadius: radius.pill,
            backgroundColor: colors.tints.found,
          }}
        >
          <Icon name="check-circle" size={12} color={colors.brand.found} />
          <AppText variant="label" color={colors.brand.found}>
            WPI verified
          </AppText>
        </View>
      </View>
    </Card>
  );
}
