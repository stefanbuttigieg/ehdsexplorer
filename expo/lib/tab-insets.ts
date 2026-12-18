import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

// The native iOS tab bar's height above the home indicator, for a screen that manages its own insets.
const IOS_TAB_BAR = 64;

/**
 * Top and bottom padding for a tab screen's scroll content. iOS insets an ordinary tab screen itself; a full-bleed
 * one (drawn under the status bar) takes both edges here.
 */
export function useTabInsets(fullBleed = false): { top: number; bottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "ios") {
    return fullBleed ? { top: insets.top, bottom: insets.bottom + IOS_TAB_BAR } : { top: 0, bottom: 0 };
  }
  if (Platform.OS === "android") return { top: insets.top, bottom: fullBleed ? insets.bottom : 0 };
  return { top: insets.top, bottom: clearance };
}
