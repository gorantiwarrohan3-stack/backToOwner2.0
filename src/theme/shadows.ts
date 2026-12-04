import type { ViewStyle } from 'react-native';

/** Soft card elevation. Shadow color is black on both themes. */
export const cardShadow: ViewStyle = {
  elevation: 1,
  shadowColor: 'black',
  shadowOpacity: 0.06,
  shadowRadius: 3,
  shadowOffset: { width: 0, height: 1 },
};
