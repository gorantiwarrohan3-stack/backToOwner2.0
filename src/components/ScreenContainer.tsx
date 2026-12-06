import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useKeyboardVisible } from '@/hooks/useKeyboardVisible';
import { sizes, spacing, useTheme } from '@/theme';

export interface ScreenContainerProps {
  children: ReactNode;
  scroll?: boolean;
  /** Pinned above the scroll area (usually the TopBar), so it never scrolls away. */
  header?: ReactNode;
  /** Content pinned under the scroll area (e.g. sticky primary button). */
  footer?: ReactNode;
  /** Pass false when a TopBar already handles the top inset. */
  topInset?: boolean;
  padded?: boolean;
  /**
   * Screens with text inputs: lift the content above the keyboard (iOS padding; Android resizes
   * the window, see `softwareKeyboardLayoutMode` in app.config.ts), scroll the focused input
   * into view, and drop the footer's bottom inset while the keyboard covers it.
   */
  keyboardAvoiding?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}

/** Distance kept between the top of the viewport and a focused input after scrolling to it. */
const INPUT_TOP_MARGIN = 96;

export function ScreenContainer({
  children,
  scroll,
  header,
  footer,
  topInset = true,
  padded = true,
  keyboardAvoiding,
  contentStyle,
}: ScreenContainerProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { breakpoint } = useBreakpoint();
  const keyboardVisible = useKeyboardVisible();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const viewportH = useRef(0);
  const contentH = useRef(0);
  const maxWidth = breakpoint === 'wide' ? sizes.maxContentWidth : undefined;

  useEffect(() => {
    if (!scroll || !keyboardAvoiding) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const sub = Keyboard.addListener('keyboardDidShow', () => {
      // Wait a beat so the window has finished resizing before measuring.
      timer = setTimeout(() => {
        const input = TextInput.State.currentlyFocusedInput();
        const inner = scrollRef.current?.getInnerViewRef();
        if (!input || !inner) return;
        input.measureLayout(
          inner as never,
          (_x: number, y: number) => {
            const maxY = Math.max(0, contentH.current - viewportH.current);
            scrollRef.current?.scrollTo({
              y: Math.min(Math.max(0, y - INPUT_TOP_MARGIN), maxY),
              animated: true,
            });
          },
          () => undefined,
        );
      }, 120);
    });
    return () => {
      sub.remove();
      if (timer) clearTimeout(timer);
    };
  }, [scroll, keyboardAvoiding]);

  const column: ViewStyle = {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    maxWidth,
    paddingHorizontal: padded ? spacing.screenX : 0,
  };

  const body = scroll ? (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1 }}
      onLayout={(e) => {
        viewportH.current = e.nativeEvent.layout.height;
      }}
      onContentSizeChange={(_w, h) => {
        contentH.current = h;
      }}
      contentContainerStyle={[
        {
          flexGrow: 1,
          gap: spacing.block,
          paddingVertical: spacing.block,
          width: '100%',
          alignSelf: 'center',
          maxWidth,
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

  const bottomInset = keyboardAvoiding && keyboardVisible ? 0 : insets.bottom;

  const root = (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        paddingTop: topInset ? insets.top : 0,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }}
    >
      {header ? (
        <View
          style={{
            width: '100%',
            alignSelf: 'center',
            maxWidth,
            paddingHorizontal: padded ? spacing.screenX : 0,
            paddingTop: scroll ? spacing.block : 0,
          }}
        >
          {header}
        </View>
      ) : null}
      {body}
      {footer ? (
        <View
          style={{
            width: '100%',
            alignSelf: 'center',
            maxWidth,
            paddingHorizontal: spacing.screenX,
            paddingTop: spacing.md,
            paddingBottom: bottomInset + spacing.screenX,
          }}
        >
          {footer}
        </View>
      ) : (
        <View style={{ height: bottomInset }} />
      )}
    </View>
  );

  if (!keyboardAvoiding) return root;
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      // iOS has no automatic resize. On Android the window itself resizes (explicit
      // `softwareKeyboardLayoutMode: 'resize'`), so adding padding there would double up.
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {root}
    </KeyboardAvoidingView>
  );
}
