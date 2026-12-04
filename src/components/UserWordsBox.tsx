import type { ReactNode } from 'react';
import { View } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';

/** Solid ink outline: the user's own typed words. Never styled like an AI chip. */
export function UserWordsBox({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        borderWidth: 2,
        borderStyle: 'solid',
        borderColor: colors.userInk,
        borderRadius: radius.button,
        padding: spacing.md,
        backgroundColor: colors.surface,
      }}
    >
      {children}
    </View>
  );
}
