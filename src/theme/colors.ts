/** All colors live here. No hex values anywhere else in the codebase. */

export const brand = {
  crimson: '#AC2B37',
  crimsonInk: '#7E1F28',
  found: '#146C5E',
  lost: '#F2A93B',
  lostText: '#8A5E10',
  safeZone: '#3550A0',
  aiViolet: '#6A4BC4',
} as const;

/** Neutrals shared by both themes. */
export const neutrals = {
  white: '#FFFFFF',
  /** Dark ink used for text on amber and for solid user-text outlines. */
  ink: '#1E2227',
  /** Solid grey border for toggled-off AI chips. */
  chipOffBorder: '#9AA1AB',
} as const;

export interface Palette {
  bg: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  /** Text/icon color placed on a crimson, teal or indigo fill. */
  onBrand: string;
  /** Text/icon color placed on the amber fill. */
  onLost: string;
  /** Outline of the user's own typed words (solid ink box). */
  userInk: string;
  /** Muted fill for disabled or neutral surfaces. */
  surfaceMuted: string;
  /** Scrim behind sheets and modals. */
  scrim: string;
  /**
   * Text and icon colors for brand hues placed on the surface, the background or a brand tint.
   * Each is at least 4.5:1 in its theme. Use these for text; use `brand.*` only for fills.
   */
  foundText: string;
  safeZoneText: string;
  aiText: string;
  lostText: string;
  linkText: string;
}

export const lightPalette: Palette = {
  bg: '#F7F5F1',
  surface: '#FFFFFF',
  text: '#1E2227',
  textMuted: '#5E6670',
  border: '#E4E0D8',
  onBrand: neutrals.white,
  onLost: neutrals.ink,
  userInk: neutrals.ink,
  surfaceMuted: '#EFEBE3',
  scrim: 'rgba(0,0,0,0.4)',
  foundText: brand.found,
  safeZoneText: brand.safeZone,
  aiText: brand.aiViolet,
  lostText: brand.lostText,
  linkText: brand.crimson,
};

export const darkPalette: Palette = {
  bg: '#16181C',
  surface: '#1F2227',
  text: '#F2F0EC',
  textMuted: '#9AA1AB',
  border: '#2C2F35',
  onBrand: neutrals.white,
  onLost: neutrals.ink,
  userInk: '#F2F0EC',
  surfaceMuted: '#272B31',
  scrim: 'rgba(0,0,0,0.6)',
  foundText: '#4DD0B4',
  safeZoneText: '#9DB0F5',
  aiText: '#B9A6F7',
  lostText: brand.lost,
  linkText: '#F2808B',
};

export interface GradientToken {
  colors: readonly [string, string];
  start: { x: number; y: number };
  end: { x: number; y: number };
}

/**
 * Gradients from the hi-fi prototype. They represent a photo or the phone lock
 * screen, not the app surface, so they are identical in light and dark themes.
 */
export const gradients = {
  /** Item thumbnail placeholder (135deg). */
  thumb: {
    colors: ['#DCD7CC', '#C7C1B3'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  /** Second stripe tone for the striped photo placeholder (Describe / Review). */
  thumbStripe: {
    colors: ['#DCD7CC', '#D2CCBE'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  /** T2-1 simulated lock screen (180deg). */
  lockScreen: {
    colors: ['#3A3F47', '#1B1D21'],
    start: { x: 0.5, y: 0 },
    end: { x: 0.5, y: 1 },
  },
} as const satisfies Record<string, GradientToken>;

/** Text color on the lock screen (clock, date, notification). */
export const lockScreenText = neutrals.white;

/** Notification card fill and dimmed text on the simulated lock screen. */
export const lockScreenCard = 'rgba(255,255,255,0.14)';
export const lockScreenDim = 'rgba(255,255,255,0.7)';

/** Camera viewfinder backdrop and the guide / control overlay on top of it. */
export const camera = {
  backdrop: '#000000',
  guide: 'rgba(255,255,255,0.85)',
  control: 'rgba(255,255,255,0.18)',
} as const;

/** Icon color on the neutral thumbnail placeholder. */
export const thumbIcon = '#6F685A';

/** `#RRGGBB` + alpha 0..1 to `rgba()`. */
export function alpha(hex: string, a: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export const tints = {
  found: alpha(brand.found, 0.14),
  lost: alpha(brand.lost, 0.22),
  safeZone: alpha(brand.safeZone, 0.08),
  warning: alpha(brand.lost, 0.1),
  ai: alpha(brand.aiViolet, 0.1),
  crimson: alpha(brand.crimson, 0.1),
} as const;

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeColors extends Palette {
  brand: typeof brand;
  tints: typeof tints;
  gradients: typeof gradients;
  lockScreenText: string;
  lockScreenCard: string;
  lockScreenDim: string;
  thumbIcon: string;
  camera: typeof camera;
  chipOffBorder: string;
  white: string;
  ink: string;
}

export function buildColors(isDark: boolean): ThemeColors {
  return {
    ...(isDark ? darkPalette : lightPalette),
    brand,
    tints,
    gradients,
    lockScreenText,
    lockScreenCard,
    lockScreenDim,
    thumbIcon,
    camera,
    chipOffBorder: neutrals.chipOffBorder,
    white: neutrals.white,
    ink: neutrals.ink,
  };
}
