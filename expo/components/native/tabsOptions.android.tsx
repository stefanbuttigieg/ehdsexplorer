import type { NativeTabsProps } from "expo-router/native-tabs";
import { useMemo } from "react";

import { useMaterial } from "@/lib/material";

// The navigation bar otherwise takes the wallpaper's palette, not the app's.
export function usePlatformTabsOptions(): Partial<NativeTabsProps> {
  const m = useMaterial();
  return useMemo(
    () =>
      m
        ? {
            backgroundColor: m.surfaceContainer,
            indicatorColor: m.secondaryContainer,
            rippleColor: `${m.onSurface.slice(0, 7)}1F`,
            iconColor: { default: m.onSurfaceVariant, selected: m.onSecondaryContainer },
            labelStyle: { default: { color: m.onSurfaceVariant }, selected: { color: m.onSurface } },
            badgeBackgroundColor: m.error,
            badgeTextColor: m.onError,
          }
        : {},
    [m],
  );
}
