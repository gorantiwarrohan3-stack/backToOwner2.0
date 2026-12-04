import { Pressable, TextInput, View } from 'react-native';
import { fonts, radius, sizes, spacing, typography, useTheme } from '@/theme';
import { Icon } from './Icon';

export interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
}

export function SearchField({ value, onChangeText }: SearchFieldProps) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: sizes.touch,
        paddingHorizontal: spacing.md,
        gap: spacing.sm,
        borderRadius: radius.button,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
      }}
    >
      <Icon name="search" size={18} color={colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={'Search "AirPods", "Fuller Labs"…'}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Search items"
        returnKeyType="search"
        autoCorrect={false}
        style={[typography.body, { flex: 1, color: colors.text, fontFamily: fonts.regular }]}
      />
      {value ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={12}
        >
          <Icon name="x" size={18} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}
