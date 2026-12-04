import type { ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { sizes, spacing, useTheme } from '@/theme';

export interface ScreenContainerProps {
  children: ReactNode;
  scroll?: boolean;
  /** Content pinned under the scroll area (e.g. sticky primary button). */
  footer?: ReactNode;
  /** Pass false when a TopBar already handles the top inset. */
  topInset?: boolean;
  padded?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}

export function ScreenContainer({
  children,
  scroll,
  footer,
  topInset = true,
  padded = true,
  contentStyle,
}: ScreenContainerProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { breakpoint } = useBreakpoint();
  const column: ViewStyle = {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    maxWidth: breakpoint === 'wide' ? sizes.maxContentWidth : undefined,
    paddingHorizontal: padded ? spacing.screenX : 0,
  };

  const body = scroll ? (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[
        {
          flexGrow: 1,
          gap: spacing.block,
          paddingVertical: spacing.block,
          width: '100%',
          alignSelf: 'center',
          maxWidth: breakpoint === 'wide' ? sizes.maxContentWidth : undefined,
          paddingHorizontal: padded ? spacing.screenX : 0,
        },
        contentStyle,
      ]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[column, contentStyle]}>{children}</View>
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        paddingTop: topInset ? insets.top : 0,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }}
    >
      {body}
      {footer ? (
        <View
          style={{
            width: '100%',
            alignSelf: 'center',
            maxWidth: breakpoint === 'wide' ? sizes.maxContentWidth : undefined,
            paddingHorizontal: spacing.screenX,
            paddingTop: spacing.md,
            paddingBottom: insets.bottom + spacing.screenX,
          }}
        >
          {footer}
        </View>
      ) : (
        <View style={{ height: insets.bottom }} />
      )}
    </View>
  );
}
