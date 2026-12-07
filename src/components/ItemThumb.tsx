import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image } from 'react-native';
import type { Category } from '@/types';
import { radius, sizes, useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';

const CATEGORY_ICON: Record<Category, IconName> = {
  Electronics: 'headphones',
  Keys: 'key',
  'ID cards': 'credit-card',
  Bottles: 'droplet',
  Clothing: 'tag',
  Books: 'book',
  Bags: 'briefcase',
  Other: 'box',
};

export interface ItemThumbProps {
  category?: Category;
  photoUri?: string;
  size?: number;
  /** Spoken description of the photo. Defaults to the category. */
  accessibilityLabel?: string;
}

/** Photo, or a neutral gradient placeholder with a category icon. */
export function ItemThumb({
  category = 'Other',
  photoUri,
  size = sizes.thumbSm,
  accessibilityLabel,
}: ItemThumbProps) {
  const { colors } = useTheme();
  const g = colors.gradients.thumb;
  // A photo whose file is gone (cleared cache after a restart) falls back to the placeholder.
  const [broken, setBroken] = useState(false);
  if (photoUri && !broken) {
    return (
      <Image
        source={{ uri: photoUri }}
        accessible
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel ?? `Photo of the ${category.toLowerCase()} item`}
        accessibilityIgnoresInvertColors
        onError={() => setBroken(true)}
        style={{ width: size, height: size, borderRadius: radius.thumb }}
      />
    );
  }
  return (
    // The placeholder only repeats the category, which the surrounding text already says.
    <LinearGradient
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      colors={g.colors}
      start={g.start}
      end={g.end}
      style={{
        width: size,
        height: size,
        borderRadius: radius.thumb,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={CATEGORY_ICON[category]} size={size * 0.42} color={colors.thumbIcon} />
    </LinearGradient>
  );
}
