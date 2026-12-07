import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useTheme } from '@/theme';

export type IconName = ComponentProps<typeof Feather>['name'];

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

/** 2px line icons (Feather). Decorative by default; label the parent touchable instead. */
export function Icon({ name, size = 20, color }: IconProps) {
  const { colors } = useTheme();
  return (
    <Feather
      name={name}
      size={size}
      color={color ?? colors.text}
      accessible={false}
      importantForAccessibility="no"
      accessibilityElementsHidden
    />
  );
}
