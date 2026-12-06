import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Icon, PinMarker, type PinKind } from '@/components';
import { cardShadow, radius, sizes, spacing, useTheme } from '@/theme';

const ROWS: { kind: PinKind; text: string }[] = [
  { kind: 'lost', text: 'Ring = lost item' },
  { kind: 'found', text: 'Check pin = found item' },
  { kind: 'safezone', text: 'Shield = Safe Zone' },
];

/** Small collapsible key explaining the three pin shapes. Collapsed by default. */
export function MapLegend() {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View
      style={[
        {
          alignSelf: 'flex-start',
          borderRadius: radius.card,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
        },
        cardShadow,
      ]}
    >
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={open ? 'Hide legend' : 'Show legend'}
        accessibilityState={{ expanded: open }}
        style={{
          minHeight: sizes.touch,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          paddingHorizontal: spacing.md,
        }}
      >
        <Icon name="info" size={16} />
        <AppText variant="heading">Legend</AppText>
        <Icon name={open ? 'chevron-down' : 'chevron-up'} size={16} color={colors.textMuted} />
      </Pressable>
      {open ? (
        <View style={{ paddingHorizontal: spacing.md, paddingBottom: spacing.sm }}>
          {ROWS.map((r) => (
            <View
              key={r.kind}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}
            >
              <PinMarker kind={r.kind} size={sizes.legendPin} />
              <AppText variant="body">{r.text}</AppText>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
