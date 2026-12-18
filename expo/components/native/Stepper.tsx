import { Pressable, Text, View } from "react-native";

import { tick } from "@/lib/haptics";
import { radius, useThemeColors } from "@/lib/theme";

import type { StepperProps } from "./types";

export function Stepper({ label, detail, value, min = 0, max = 99, step = 1, onChange, format = String }: StepperProps) {
  const c = useThemeColors();
  const shown = format(value);
  const set = (v: number) => {
    const next = Math.min(max, Math.max(min, v));
    if (next === value) return;
    tick();
    onChange(next);
  };
  const button = (sign: 1 | -1) => {
    const off = sign > 0 ? value >= max : value <= min;
    return (
      <Pressable
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        disabled={off}
        onPress={() => set(value + sign * step)}
        // A static style: NativeWind's Pressable drops the function form, and the button's size with it.
        // react-native-web ignores hitSlop: the press area is 44 px tall and the negative margin keeps the capsule 32 px.
        style={{ width: 47, height: 44, marginVertical: -6, alignItems: "center", justifyContent: "center", opacity: off ? 0.35 : 1 }}
        className="active:opacity-50"
      >
        <Text style={{ fontSize: 20, color: c.foreground }}>{sign > 0 ? "+" : "−"}</Text>
      </Pressable>
    );
  };
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: shown }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => set(value + (e.nativeEvent.actionName === "increment" ? step : -step))}
      style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 17, color: c.foreground }}>{label}</Text>
        {detail ? <Text style={{ fontSize: 15, color: c.mutedForeground }}>{detail}</Text> : null}
      </View>
      <Text style={{ fontSize: 17, fontWeight: "600", color: c.foreground, fontVariant: ["tabular-nums"] }}>{shown}</Text>
      <View style={{ flexDirection: "row", borderRadius: radius.control, backgroundColor: c.muted }}>
        {button(-1)}
        {button(1)}
      </View>
    </View>
  );
}
