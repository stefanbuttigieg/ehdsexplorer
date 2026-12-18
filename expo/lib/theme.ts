import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// The idea: the Regulation as a pocket Official Journal, a blue masthead over white pages whose articles are found
// by the number in the margin. Pages turn; nothing fades.

// Sora for numbers and headings, loaded in the root layout; the legal text itself stays in the system face.
export const fonts = { display: "Sora_700Bold", heading: "Sora_600SemiBold" } as const;

// The masthead: the one surface that carries the blue at full strength, in both appearances.
export const masthead = {
  light: { ground: "#14598f", ink: "#ffffff", quiet: "#d3e5f3", track: "#3a78a8" },
  dark: { ground: "#123f63", ink: "#ffffff", quiet: "#c6dcee", track: "#2f5f86" },
} as const;

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f8fafc",
    foreground: "#17212b",
    card: "#ffffff",
    cardForeground: "#17212b",
    primary: "#14598f",
    primaryForeground: "#ffffff",
    secondary: "#e8ecf0",
    secondaryForeground: "#17212b",
    muted: "#e8ecf0",
    mutedForeground: "#4e5c6a",
    destructive: "#be1e2d",
    destructiveForeground: "#ffffff",
    border: "#dee4ea",
    input: "#e8ecf0",
  },
  dark: {
    background: "#0c131a",
    foreground: "#eef3f7",
    card: "#16202a",
    cardForeground: "#eef3f7",
    primary: "#6eb8ec",
    primaryForeground: "#091621",
    secondary: "#1e2a36",
    secondaryForeground: "#eef3f7",
    muted: "#1e2a36",
    mutedForeground: "#9dadbb",
    destructive: "#ff7068",
    destructiveForeground: "#210604",
    border: "#283542",
    input: "#1e2a36",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function useMasthead() {
  return masthead[useAppColorScheme()];
}

export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
