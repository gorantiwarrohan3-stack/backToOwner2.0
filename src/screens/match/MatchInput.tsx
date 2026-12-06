import { TextInput } from 'react-native';
import { radius, spacing, typography, useTheme } from '@/theme';

export interface MatchInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  accessibilityLabel: string;
  multiline?: boolean;
}

/** Plain outlined text field used by Ask the finder and Owner check. */
export function MatchInput({
  value,
  onChangeText,
  placeholder,
  accessibilityLabel,
  multiline,
}: MatchInputProps) {
  const { colors } = useTheme();
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      accessibilityLabel={accessibilityLabel}
      multiline={multiline}
      style={[
        typography.body,
        {
          color: colors.text,
          minHeight: multiline ? 72 : 48,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          textAlignVertical: multiline ? 'top' : 'center',
          borderRadius: radius.button,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
        },
      ]}
    />
  );
}
