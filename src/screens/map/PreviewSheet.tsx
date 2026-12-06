import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useEffect, useRef, type ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';

export interface PreviewSheetProps {
  /** Content for the open pin, or null when closed. */
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Collapsible preview card above the map. Closes on drag-down or when `open` is false. */
export function PreviewSheet({ open, onClose, children }: PreviewSheetProps) {
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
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
