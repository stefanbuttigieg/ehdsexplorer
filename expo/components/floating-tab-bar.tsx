import type { BottomTabBarProps } from "expo-router/js-tabs";

import type { TabAction } from "./tab-action-shared";

/** Bottom space a tab screen's scroll content needs to clear the tab bar. Native tab bars inset content themselves. */
export function useTabBarClearance(): number {
  return 0;
}

/** The floating tab bar is Quick view only; the phones use `NativeTabs`. */
export function FloatingTabBar(
  _props: BottomTabBarProps & { action?: TabAction },
) {
  return null;
}
