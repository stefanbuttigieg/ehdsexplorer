import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useState } from "react";
import { Pressable, View, type ViewStyle } from "react-native";
import Animated, { LinearTransition, ZoomIn, ZoomOut } from "react-native-reanimated";

import { tick } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";

import { GlassSurface } from "./GlassSurface";

export type GlassAction = {
  id: string;
  label: string;
  icon: SymbolViewProps["name"];
  onPress: () => void;
};

export type GlassActionsProps = {
  actions: GlassAction[];
  /** The closed button's symbol; it turns into a close mark while open. */
  icon?: SymbolViewProps["name"];
  accessibilityLabel?: string;
  /** Which way the actions grow out of the button. */
  direction?: "left" | "right" | "up" | "down";
  /** Symbol color; on Liquid Glass the system picks a legible one when unset. */
  color?: string;
};

export const CELL = 56;

const flow: Record<NonNullable<GlassActionsProps["direction"]>, ViewStyle["flexDirection"]> = {
  left: "row-reverse",
  right: "row",
  up: "column-reverse",
  down: "column",
};

const closeIcon: SymbolViewProps["name"] = { ios: "xmark", android: "close", web: "close" };
const plusIcon: SymbolViewProps["name"] = { ios: "plus", android: "add", web: "add" };

/** Glass circles that spring out of the button in turn; Android, web, and iOS before Liquid Glass. */
export function GlassActionsFallback({
  actions,
  icon = plusIcon,
  accessibilityLabel = "More actions",
  direction = "left",
  color,
}: GlassActionsProps) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const cell = (name: SymbolViewProps["name"], label: string, onPress: () => void, expanded?: boolean) => (
    <GlassSurface style={{ width: CELL, height: CELL, borderRadius: CELL / 2, padding: 0 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={expanded === undefined ? undefined : { expanded }}
        onPress={onPress}
        className="flex-1 items-center justify-center active:opacity-60"
      >
        <SymbolView name={name} size={22} tintColor={color ?? colors.foreground} />
      </Pressable>
    </GlassSurface>
  );
  return (
    <View style={{ flexDirection: flow[direction], alignItems: "center", alignSelf: "flex-start", gap: 16 }}>
      <Animated.View layout={LinearTransition.springify().dampingRatio(1)}>
        {cell(
          open ? closeIcon : icon,
          open ? "Close" : accessibilityLabel,
          () => {
            tick();
            setOpen((v) => !v);
          },
          open,
        )}
      </Animated.View>
      {open
        ? actions.map((a, i) => (
            <Animated.View
              key={a.id}
              entering={ZoomIn.springify().dampingRatio(1).delay(i * 40)}
              exiting={ZoomOut.duration(160)}
              layout={LinearTransition.springify().dampingRatio(1)}
            >
              {cell(a.icon, a.label, () => {
                setOpen(false);
                a.onPress();
              })}
            </Animated.View>
          ))
        : null}
    </View>
  );
}
