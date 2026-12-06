import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onKeep}>
      <Pressable
        onPress={onKeep}
        accessibilityLabel={keepLabel}
        accessibilityRole="button"
        style={{ flex: 1, backgroundColor: colors.scrim, justifyContent: 'flex-end' }}
      >
        <Pressable
          accessible={false}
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
        </Pressable>
      </Pressable>
    </Modal>
  );
}
