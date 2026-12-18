import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

import { radius, useAppColorScheme } from "@/lib/theme";

export type GlassSurfaceProps = {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

const shape = { alignSelf: "flex-start", borderRadius: radius.hero, padding: 8 } as const;

// Web build: clear and blurred like Liquid Glass, so the preview shows how little it separates from what scrolls under it.
// GlassSurface.native.tsx renders Liquid Glass, or a system blur below iOS 26.
export function GlassSurface({ style, children }: GlassSurfaceProps) {
  const dark = useAppColorScheme() === "dark";
  const glass = {
    backgroundColor: dark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.22)",
    backdropFilter: "blur(14px) saturate(1.6)",
  } as ViewStyle;
  return <View style={[shape, glass, style]}>{children}</View>;
}
