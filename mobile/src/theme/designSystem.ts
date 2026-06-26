/**
 * Design system theme configuration for Light, Dark, and High Contrast modes.
 */

export const colors = {
  light: {
    primary: "#2563EB",
    secondary: "#14B8A6",
    success: "#22C55E",
    warning: "#F59E0B",
    error: "#EF4444",
    background: "#F8FAFC",
    surface: "#FFFFFF",
    textPrimary: "#0F172A",
    textSecondary: "#64748B",
    divider: "#E2E8F0",
  },
  dark: {
    primary: "#3B82F6",
    secondary: "#2DD4BF",
    success: "#4ADE80",
    warning: "#FBBF24",
    error: "#F87171",
    background: "#0F172A",
    surface: "#1E293B",
    textPrimary: "#F8FAFC",
    textSecondary: "#94A3B8",
    divider: "#334155",
  },
  highcontrast: {
    primary: "#0000FF",
    secondary: "#008080",
    success: "#008000",
    warning: "#FF8C00",
    error: "#FF0000",
    background: "#FFFFFF",
    surface: "#FFFFFF",
    textPrimary: "#000000",
    textSecondary: "#000000",
    divider: "#000000",
  },
};

export const typography = {
  sizes: {
    displayLarge: 32,
    displayMedium: 24,
    headline: 20,
    title: 16,
    body: 14,
    caption: 11,
  },
  lineHeights: {
    displayLarge: 40,
    displayMedium: 32,
    headline: 28,
    title: 24,
    body: 20,
    caption: 16,
  },
  weights: {
    bold: "900",
    semibold: "700",
    medium: "600",
    regular: "400",
  } as const,
};

export const spacing = {
  s4: 4,
  s8: 8,
  s12: 12,
  s16: 16,
  s20: 20,
  s24: 24,
  s32: 32,
  s40: 40,
  s48: 48,
  s64: 64,
};

export const radius = {
  small: 8,
  medium: 12,
  large: 16,
  full: 24,
};
