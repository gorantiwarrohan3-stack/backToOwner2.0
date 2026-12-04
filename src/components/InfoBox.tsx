import { View } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface InfoBoxProps {
  children: string;
  /** "ok" = teal tint (okbox), "muted" = neutral. */
  tone?: 'ok' | 'muted';
  icon?: IconName;
}

export function InfoBox({ children, tone = 'muted', icon }: InfoBoxProps) {
  const { colors } = useTheme();
  const ok = tone === 'ok';
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: spacing.sm,
        alignItems: 'flex-start',
        padding: spacing.md,
        borderRadius: radius.card,
        backgroundColor: ok ? colors.tints.found : colors.surfaceMuted,
      }}
    >
      {icon ? (
        <Icon name={icon} size={16} color={ok ? colors.brand.found : colors.textMuted} />
      ) : null}
      <AppText variant="body" style={{ flex: 1 }}>
        {children}
      </AppText>
    </View>
  );
}
