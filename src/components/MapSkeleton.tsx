import { View } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';

/** Placeholder card shown over a map until `onMapReady`. Touches pass through. */
export function MapSkeleton() {
  const { colors } = useTheme();
  const block = (w: `${number}%`, h: number) => (
    <View
      style={{ width: w, height: h, borderRadius: radius.thumb, backgroundColor: colors.border }}
    />
  );
  return (
    <View
      pointerEvents="none"
      accessibilityLabel="Loading map"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: colors.surfaceMuted,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.lg,
      }}
    >
      <View
        style={{
          width: '70%',
          maxWidth: 320,
          gap: spacing.sm,
          padding: spacing.lg,
          borderRadius: radius.card,
          backgroundColor: colors.surface,
        }}
      >
        {block('60%', 14)}
        {block('100%', 10)}
        {block('80%', 10)}
      </View>
    </View>
  );
}
