import { View } from 'react-native';
import { spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface EmptyStateProps {
  message: string;
  title?: string;
  icon?: IconName;
}

export function EmptyState({ message, title, icon = 'inbox' }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      style={{
        alignItems: 'center',
        gap: spacing.sm,
        padding: spacing.xl,
        flex: 1,
        justifyContent: 'center',
      }}
    >
      <Icon name={icon} size={32} color={colors.textMuted} />
      {title ? <AppText variant="heading">{title}</AppText> : null}
      <AppText variant="body" muted style={{ textAlign: 'center' }}>
        {message}
      </AppText>
    </View>
  );
}
