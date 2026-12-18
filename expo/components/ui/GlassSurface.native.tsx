import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";

import { radius } from "@/lib/theme";

import type { GlassSurfaceProps } from "./GlassSurface";

const shape = { alignSelf: "flex-start", borderRadius: radius.hero, padding: 8 } as const;

// A control floating over content: Liquid Glass on iOS 26, the system's thin material blur elsewhere.
export function GlassSurface({ style, children }: GlassSurfaceProps) {
  if (isLiquidGlassAvailable()) {
    return <GlassView style={[shape, style]}>{children}</GlassView>;
  }
  return (
    <BlurView tint="systemThinMaterial" style={[shape, { overflow: "hidden" }, style]}>
      {children}
    </BlurView>
  );
}
