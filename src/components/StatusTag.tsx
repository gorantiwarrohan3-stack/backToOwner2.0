import { View } from 'react-native';
import type { ItemStatus } from '@/types';
import { radius, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

/** FOUND / LOST pill. Shape and text differ, not only color. */
export function StatusTag({ status }: { status: ItemStatus }) {
  const { colors } = useTheme();
  const found = status === 'found';
  const fg = found ? colors.brand.found : colors.brand.lostText;
  return (
    <View
      accessible
      accessibilityLabel={found ? 'Found' : 'Lost'}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 3,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: radius.pill,
        backgroundColor: found ? colors.tints.found : colors.tints.lost,
      }}
    >
      <Icon name={found ? 'check' : 'search'} size={11} color={fg} />
      <AppText variant="label" color={fg}>
        {found ? 'Found' : 'Lost'}
      </AppText>
    </View>
  );
}
