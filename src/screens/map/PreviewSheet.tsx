import BottomSheet, {
  BottomSheetScrollView,
  useBottomSheetTimingConfigs,
} from '@gorhom/bottom-sheet';
import { useEffect, useRef, type ReactNode } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { radius, sizes, spacing, useTheme } from '@/theme';

export interface PreviewSheetProps {
  /** Content for the open pin, or null when closed. */
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Collapsible preview card above the map. Closes on drag-down or when `open` is false. */
export function PreviewSheet({ open, onClose, children }: PreviewSheetProps) {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Centered column of at most 560, and clear of landscape cutouts.
  const sideMargin = Math.max(insets.left, insets.right, (width - sizes.maxContentWidth) / 2);
  const ref = useRef<BottomSheet>(null);
  // With reduce motion on, the sheet snaps open and shut instead of sliding.
  const reduceMotion = useReducedMotion();
  const instant = useBottomSheetTimingConfigs({ duration: 0 });

  useEffect(() => {
    if (open) ref.current?.snapToIndex(0);
    else ref.current?.close();
  }, [open]);

  return (
    <BottomSheet
      ref={ref}
      index={-1}
      enableDynamicSizing
      maxDynamicContentSize={height * 0.6}
      enablePanDownToClose
      animationConfigs={reduceMotion ? instant : undefined}
      style={{ marginHorizontal: sideMargin }}
      onClose={onClose}
      backgroundStyle={{
        backgroundColor: colors.surface,
        borderTopLeftRadius: radius.card,
        borderTopRightRadius: radius.card,
      }}
      handleIndicatorStyle={{ backgroundColor: colors.chipOffBorder }}
    >
      <BottomSheetScrollView
        contentContainerStyle={{
          padding: spacing.screenX,
          paddingBottom: spacing.xl,
          gap: spacing.block,
        }}
      >
        {/* Dragging down is not available to everyone, so the sheet also has a Close button. */}
        <View style={{ alignItems: 'flex-end', marginBottom: -spacing.xl }}>
          <Pressable
            onPress={() => ref.current?.close()}
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
            style={{
              width: sizes.touch,
              height: sizes.touch,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="x" size={22} />
          </Pressable>
        </View>
        {children}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}
