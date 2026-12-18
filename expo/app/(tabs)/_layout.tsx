import { NativeTabs } from "expo-router/native-tabs";

import { usePlatformTabsOptions } from "@/components/native";
import { appTabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const tabs = usePlatformTabsOptions();
  const colors = useThemeColors();
  return (
    <NativeTabs {...tabs} tintColor={colors.primary} labelVisibilityMode="labeled">
      {appTabs.map((tab) => (
        <NativeTabs.Trigger
          key={tab.name}
          name={tab.name}
          role={tab.name === "search" ? "search" : undefined}
          disableAutomaticContentInsets={tab.fullBleed}
        >
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
