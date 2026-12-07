import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { radius, sizes, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';

export interface ConfirmSheetProps {
  visible: boolean;
  title: string;
  message?: string;
  /** Safe choice, shown first (outline). */
  keepLabel: string;
  /** Destructive choice (primary). */
  confirmLabel: string;
  onKeep: () => void;
  onConfirm: () => void;
}

/** Bottom confirm sheet with two choices, e.g. "Discard this report?". */
export function ConfirmSheet({
  visible,
  title,
  message,
  keepLabel,
  confirmLabel,
  onKeep,
  onConfirm,
}: ConfirmSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={onKeep}
    >
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        {/* The scrim is a sibling of the sheet, so the sheet's own controls stay reachable. */}
        <Pressable
          onPress={onKeep}
          accessibilityLabel={keepLabel}
          accessibilityRole="button"
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
        />
        <View
          style={{
            width: '100%',
            maxWidth: sizes.maxContentWidth,
            alignSelf: 'center',
            backgroundColor: colors.surface,
            borderTopLeftRadius: radius.card,
            borderTopRightRadius: radius.card,
            padding: spacing.lg,
            gap: spacing.md,
            paddingBottom: insets.bottom + spacing.lg,
            paddingLeft: insets.left + spacing.lg,
            paddingRight: insets.right + spacing.lg,
          }}
        >
          <AppText variant="title" accessibilityRole="header">
            {title}
          </AppText>
          {message ? (
            <AppText variant="body" muted>
              {message}
            </AppText>
          ) : null}
          <View style={{ gap: spacing.sm }}>
            <Button label={keepLabel} variant="outline" onPress={onKeep} />
            <Button label={confirmLabel} onPress={onConfirm} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
