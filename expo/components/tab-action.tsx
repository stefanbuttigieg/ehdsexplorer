import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable } from "react-native";

import { useMaterial } from "@/lib/material";
import { useThemeColors } from "@/lib/theme";

import type { TabAction } from "./tab-action-shared";

export {
  TAB_ACTION_ROUTE,
  TabActionPlaceholder,
  type TabAction,
} from "./tab-action-shared";

/**
 * Android: a Material floating action button above the bottom bar, on the tab screens the action belongs to.
 * On iPhone and in Quick view the action sits beside the tab bar instead, so this renders nothing there.
 */
export function TabActionFab({ action }: { action: TabAction }) {
  const colors = useThemeColors();
  const m = useMaterial();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={action.title}
      onPress={() => router.push(action.href)}
      style={{
        position: "absolute",
        right: 16,
        bottom: 16,
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: m?.primaryContainer ?? colors.primary,
        alignItems: "center",
        justifyContent: "center",
        elevation: 3,
      }}
    >
      <SymbolView
        name={{ android: action.md, web: action.web } as never}
        tintColor={m?.onPrimaryContainer ?? colors.primaryForeground}
        size={24}
      />
    </Pressable>
  );
}
