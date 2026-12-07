export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  /** Screen horizontal padding. */
  screenX: 16,
  /** Vertical gap between blocks. */
  block: 14,
  lg: 20,
  xl: 28,
} as const;

export const radius = {
  card: 14,
  button: 12,
  pill: 999,
  thumb: 10,
} as const;

export const sizes = {
  /** Minimum touch target (dp). */
  touch: 48,
  maxContentWidth: 560,
  /** Cap for the two-column Home grid on very wide screens. */
  maxGridWidth: 1120,
  buttonVPad: 14,
  iconStroke: 2,
  thumbSm: 52,
  thumbMd: 96,
  shutter: 58,
  stepBarHeight: 4,
  dashedBorder: 1.5,
  /** Pin diameter on the T1-4 mini map. */
  miniPin: 22,
  /** Pin diameter inside the Map tab legend. */
  legendPin: 22,
  /** Height of the T2-5 pickup map. */
  pickupMap: 240,
  /** Smallest the T2-5 pickup map shrinks to in landscape. */
  pickupMapMin: 160,
  /** Smallest camera preview in landscape. */
  cameraMin: 140,
  /** Height taken by the top bar, step bar and padding above the camera in landscape. */
  cameraChrome: 140,
} as const;

/** Breakpoints in dp (PRD section 10). */
export const breakpoints = {
  regular: 360,
  wide: 600,
  grid: 840,
} as const;
