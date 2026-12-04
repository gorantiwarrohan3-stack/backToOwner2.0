import { Text, type TextProps, type TextStyle } from 'react-native';
import { typography, useTheme, type TextVariant } from '@/theme';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  muted?: boolean;
  color?: string;
  weight?: TextStyle['fontFamily'];
}

export function AppText({ variant = 'body', muted, color, weight, style, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  const resolved = color ?? (muted ? colors.textMuted : colors.text);
  return (
    <Text
      {...rest}
      style={[
        typography[variant],
        { color: resolved },
        weight ? { fontFamily: weight } : null,
        style,
      ]}
    />
  );
}
