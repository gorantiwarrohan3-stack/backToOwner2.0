import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { radius, sizes, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

export interface PickerSheetProps {
  visible: boolean;
  title: string;
  options: readonly string[];
  selected?: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

/** Simple bottom-sheet style option list used for category and building pickers. */
export function PickerSheet({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: PickerSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        {/* The scrim is a sibling of the sheet, so the sheet's own controls stay reachable. */}
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
        />
        <View
          style={{
            width: '100%',
            maxWidth: sizes.maxContentWidth,
            alignSelf: 'center',
            maxHeight: '70%',
            backgroundColor: colors.surface,
            borderTopLeftRadius: radius.card,
            borderTopRightRadius: radius.card,
            paddingBottom: insets.bottom + spacing.md,
            paddingLeft: insets.left,
            paddingRight: insets.right,
          }}
        >
          <AppText variant="title" accessibilityRole="header" style={{ padding: spacing.lg }}>
            {title}
          </AppText>
          <ScrollView>
            {options.map((o) => (
              <Pressable
                key={o}
                onPress={() => onSelect(o)}
                accessibilityRole="button"
                accessibilityLabel={o}
                accessibilityState={{ selected: o === selected }}
                style={{
                  minHeight: 48,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: spacing.lg,
                }}
              >
                <AppText variant="heading">{o}</AppText>
                <View>{o === selected ? <Icon name="check" size={18} /> : null}</View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
