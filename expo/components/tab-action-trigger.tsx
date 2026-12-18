import { router } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import { Platform } from "react-native";

import { TAB_ACTION_ROUTE, type TabAction } from "./tab-action-shared";

/**
 * iPhone: the action as the tab bar's detached circle beside the floating bar (iOS 26). Call it inside
 * `<NativeTabs>` after the tab triggers: `{tabActionTrigger(tabAction)}`. Returns null on Android.
 */
export function tabActionTrigger(action: TabAction | undefined) {
  if (Platform.OS !== "ios" || !action) return null;
  return (
    <NativeTabs.Trigger
      key={TAB_ACTION_ROUTE}
      name={TAB_ACTION_ROUTE}
      role="search"
      disabled
      listeners={{ tabPress: () => router.push(action.href) }}
    >
      <NativeTabs.Trigger.Icon sf={action.sf} />
      <NativeTabs.Trigger.Label>{action.title}</NativeTabs.Trigger.Label>
    </NativeTabs.Trigger>
  );
}
