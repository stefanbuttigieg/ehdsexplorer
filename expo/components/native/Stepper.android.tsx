import { FilledTonalIconButton, Icon, Row } from "@expo/ui/jetpack-compose";
import { Text, View } from "react-native";

import { RollingNumber } from "@/components/ui/RollingNumber";
import { tick } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";

import { NativeHost } from "./NativeHost";
import type { StepperProps } from "./types";
import { useMaterialIcon } from "./useMaterialIcon";

/**
 * Label, the value rolling as it changes, and a pair of Material tonal icon buttons.
 *
 * Material has no stepper; TalkBack reads the row as one adjustable element, so the buttons stay out of its order.
 */
export function Stepper({ label, detail, value, min = 0, max = 99, step = 1, onChange, format = String }: StepperProps) {
  const c = useThemeColors();
  const remove = useMaterialIcon("remove");
  const add = useMaterialIcon("add");
  const shown = format(value);
  const set = (v: number) => {
    const next = Math.min(max, Math.max(min, v));
    if (next === value) return;
    tick();
    onChange(next);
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
        <Text style={{ fontSize: 16, lineHeight: 24, color: c.foreground }}>{label}</Text>
        {detail ? <Text style={{ fontSize: 14, lineHeight: 20, color: c.mutedForeground }}>{detail}</Text> : null}
      </View>
      <RollingNumber value={value} format={format} size={16} weight="medium" color={c.foreground} />
      <View importantForAccessibility="no-hide-descendants">
        <NativeHost matchContents>
          <Row verticalAlignment="center">
            <FilledTonalIconButton enabled={value > min} onClick={() => set(value - step)}>
              {remove ? <Icon source={remove} size={24} /> : null}
            </FilledTonalIconButton>
            <FilledTonalIconButton enabled={value < max} onClick={() => set(value + step)}>
              {add ? <Icon source={add} size={24} /> : null}
            </FilledTonalIconButton>
          </Row>
        </NativeHost>
      </View>
    </View>
  );
}
