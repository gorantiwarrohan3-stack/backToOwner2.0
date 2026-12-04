import { useWindowDimensions } from 'react-native';
import { breakpoints } from '@/theme/spacing';

export type Breakpoint = 'compact' | 'regular' | 'wide';

export function useBreakpoint(): { breakpoint: Breakpoint; width: number; columns: 1 | 2 } {
  const { width } = useWindowDimensions();
  const breakpoint: Breakpoint =
    width < breakpoints.regular ? 'compact' : width < breakpoints.wide ? 'regular' : 'wide';
  return { breakpoint, width, columns: width >= breakpoints.grid ? 2 : 1 };
}
