import { getMaterialColors, type MaterialColors } from "@expo/ui/jetpack-compose";
import { useMemo } from "react";

import { useAppColorScheme, useThemeColors } from "./theme";

export function useMaterial(): MaterialColors | null {
  const { primary } = useThemeColors();
  const scheme = useAppColorScheme();
  return useMemo(() => getMaterialColors({ seedColor: primary, scheme: scheme === "dark" ? "dark" : "light" }), [primary, scheme]);
}
