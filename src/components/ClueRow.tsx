import { View } from 'react-native';
import { fonts, sizes, spacing, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

export interface ClueRowProps {
  state: 'ok' | 'unsure';
  title: string;
  detail: string;
  /** Shows the violet "✦ AI read photo" suffix. */
  aiRead?: boolean;
}

export function ClueRow({ state, title, detail, aiRead }: ClueRowProps) {
  const { colors } = useTheme();
  const ok = state === 'ok';
  const accent = ok ? colors.brand.found : colors.brand.lostText;
  return (
    <View
      accessible
      accessibilityLabel={`${ok ? 'Agrees' : 'Unclear'}: ${title} ${detail}`}
      style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}
    >
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 12,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: ok ? colors.tints.found : colors.tints.lost,
          borderWidth: ok ? 0 : sizes.dashedBorder,
          borderStyle: 'dashed',
          borderColor: accent,
        }}
      >
        {ok ? (
          <Icon name="check" size={14} color={accent} />
        ) : (
          <AppText variant="caption" color={accent} weight={fonts.extrabold}>
            ?
          </AppText>
        )}
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="body">
          <AppText variant="body" weight={fonts.bold}>{`${title} `}</AppText>
          {detail}
          {aiRead ? (
            <AppText variant="caption" color={colors.brand.aiViolet}>
              {' ✦ AI read photo'}
            </AppText>
          ) : null}
        </AppText>
      </View>
    </View>
  );
}
