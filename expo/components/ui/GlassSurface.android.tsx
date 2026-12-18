import { View } from "react-native";

import { useMaterial } from "@/lib/material";
import { radius } from "@/lib/theme";

import type { GlassSurfaceProps } from "./GlassSurface";

const shape = { alignSelf: "flex-start", borderRadius: radius.hero, padding: 8 } as const;

// Material has no glass: a floating control sits on a tonal surface container, lifted by elevation.
export function GlassSurface({ style, children }: GlassSurfaceProps) {
  const m = useMaterial();
  return <View style={[shape, { backgroundColor: m?.surfaceContainerHigh, elevation: 2 }, style]}>{children}</View>;
}
