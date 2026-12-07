import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useEffect, useRef, type ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
        {children}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}
