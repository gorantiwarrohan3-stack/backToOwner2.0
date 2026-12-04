import { Platform, type TextStyle } from 'react-native';

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
  mono: Platform.select({ android: 'monospace', ios: 'Menlo', default: 'monospace' }),
} as const;

export type TextVariant = 'display' | 'title' | 'heading' | 'body' | 'caption' | 'label' | 'code';

export const typography: Record<TextVariant, TextStyle> = {
  display: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 30 },
  title: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 23, letterSpacing: -0.17 },
  heading: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21 },
  body: { fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 19 },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17 },
  label: {
    fontFamily: fonts.extrabold,
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 0.74,
    textTransform: 'uppercase',
  },
  code: {
    fontFamily: fonts.mono,
    fontWeight: '700',
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: 10,
  },
};
