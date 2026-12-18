import type { NativeStackNavigationOptions } from "expo-router/native-stack";
import { Platform } from "react-native";

import type { ThemeColors } from "@/lib/theme";

/** The native bar for a pushed screen: back, a short title, the page's own ground under it. */
export function pageOptions(title: string, colors: ThemeColors): NativeStackNavigationOptions {
  return {
    headerShown: true,
    title,
    headerBackButtonDisplayMode: "minimal",
    headerShadowVisible: false,
    headerTintColor: colors.primary,
    headerTitleStyle: { color: colors.foreground },
    contentStyle: { backgroundColor: colors.background },
    ...(Platform.OS === "web" ? { headerStyle: { backgroundColor: colors.background } } : null),
  };
}
