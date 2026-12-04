import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, spacing, useTheme } from '@/theme';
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
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        accessibilityLabel="Close"
        style={{ flex: 1, backgroundColor: colors.scrim, justifyContent: 'flex-end' }}
      >
        <Pressable
          style={{
            maxHeight: '70%',
            backgroundColor: colors.surface,
            borderTopLeftRadius: radius.card,
            borderTopRightRadius: radius.card,
            paddingBottom: insets.bottom + spacing.md,
          }}
        >
          <AppText variant="title" style={{ padding: spacing.lg }}>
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
        </Pressable>
      </Pressable>
    </Modal>
  );
}
