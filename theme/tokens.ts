/**
 * theme/tokens.ts
 * ─────────────────────────────────────────────────────────────
 * Central color + radius + spacing tokens.
 * Edit these values to reskin the entire app.
 * ─────────────────────────────────────────────────────────────
 */

export const palette = {
  // ── Brand ────────────────────────────────────────────────────
  // Teal, sampled from the UAE Desk web app's buttons and logo mark.
  primary: "#0B7972",
  primaryLight: "#139087",
  primaryDark: "#075A55",

  // Warm amber, used for the notice accent line and highlights.
  secondary: "#D9A441",
  secondaryLight: "#E7BD6B",
  secondaryDark: "#B8862B",

  // ── Semantic ─────────────────────────────────────────────────
  success: "#1F9D6B",
  warning: "#D97706",
  error: "#D14343",
  info: "#2F6FB5",

  // ── Neutrals ─────────────────────────────────────────────────
  white: "#FFFFFF",
  black: "#000000",
} as const;

export type ColorScheme = "light" | "dark";

interface ThemeTokens {
  // backgrounds
  background: string;
  backgroundSecondary: string;
  surface: string;
  surfaceSecondary: string;

  // text
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;

  // borders
  border: string;
  borderStrong: string;

  // brand
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  secondaryLight: string;
  secondaryDark: string;

  // semantic
  success: string;
  warning: string;
  error: string;
  info: string;

  // tab bar
  tabBarBg: string;
  tabBarBorder: string;
  tabBarActive: string;
  tabBarInactive: string;
}

// Light: a warm off-white page with white cards and slate text, as on the
// web app. Dark: the same hues pulled down, not a generic grey-blue.
export const lightTheme: ThemeTokens = {
  background: "#FCFAF8",
  backgroundSecondary: "#F5F2EE",
  surface: "#FFFFFF",
  surfaceSecondary: "#F9FBFC",

  textPrimary: "#16191C",
  textSecondary: "#44515A",
  textTertiary: "#7A858D",
  textInverse: "#FFFFFF",

  border: "#E8E8E6",
  borderStrong: "#D1D3D5",

  primary: palette.primary,
  primaryLight: palette.primaryLight,
  primaryDark: palette.primaryDark,
  secondary: palette.secondary,
  secondaryLight: palette.secondaryLight,
  secondaryDark: palette.secondaryDark,

  success: palette.success,
  warning: palette.warning,
  error: palette.error,
  info: palette.info,

  tabBarBg: "#FFFFFFEC",
  tabBarBorder: "#E8E8E6",
  tabBarActive: "#0B7972",
  tabBarInactive: "#7A858D",
};

export const darkTheme: ThemeTokens = {
  background: "#0E1413",
  backgroundSecondary: "#141C1B",
  surface: "#161E1D",
  surfaceSecondary: "#1B2524",

  textPrimary: "#F1EEE9",
  textSecondary: "#A6B2B5",
  textTertiary: "#74817F",
  textInverse: "#FFFFFF",

  border: "#26312F",
  borderStrong: "#364341",

  // A touch lighter than the light brand so it holds against the dark page.
  primary: "#0F9088",
  primaryLight: "#27AAA1",
  primaryDark: "#0B7972",
  secondary: palette.secondaryLight,
  secondaryLight: "#F0CE8C",
  secondaryDark: palette.secondary,

  success: "#34B987",
  warning: "#E8913A",
  error: "#E5645F",
  info: "#5B97D6",

  tabBarBg: "#161E1DEC",
  tabBarBorder: "#26312F",
  tabBarActive: "#27AAA1",
  tabBarInactive: "#74817F",
};

/** Border radii — edit once, applies everywhere */
export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  full: 9999,
} as const;

/** Spacing scale — edit once, applies everywhere */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;
