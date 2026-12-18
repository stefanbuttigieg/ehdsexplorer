import { Column, Row, Switch, Text } from "@expo/ui/jetpack-compose";
import { defaultMinSize, fillMaxWidth, toggleable, weight } from "@expo/ui/jetpack-compose/modifiers";
import * as Haptics from "expo-haptics";

import { useThemeColors } from "@/lib/theme";

import { NativeHost } from "./NativeHost";
import type { ToggleProps } from "./types";

/** A Material 3 switch row: the whole row toggles, with a ripple, and TalkBack reads it as one switch. */
export function Toggle({ label, detail, value, onChange, disabled, tint }: ToggleProps) {
  const c = useThemeColors();
  const tone = tint ?? c.primary;
  const flip = () => {
    if (disabled) return;
    const next = !value;
    // Toggle_On and Toggle_Off need API 34 and reject below it.
    const haptic = next ? Haptics.AndroidHaptics.Toggle_On : Haptics.AndroidHaptics.Toggle_Off;
    Haptics.performAndroidHapticsAsync(haptic).catch(() => {});
    onChange(next);
  };
  return (
    <NativeHost matchContents={{ vertical: true }} style={{ width: "100%" }}>
      <Row
        verticalAlignment="center"
        horizontalArrangement={{ spacedBy: 16 }}
        modifiers={[
          fillMaxWidth(),
          defaultMinSize({ minHeight: 48 }),
          toggleable(value, flip, { role: "switch", enabled: !disabled }),
        ]}
      >
        <Column modifiers={[weight(1)]}>
          <Text color={c.foreground} style={{ typography: "bodyLarge" }}>
            {label}
          </Text>
          {detail ? (
            <Text color={c.mutedForeground} style={{ typography: "bodyMedium" }}>
              {detail}
            </Text>
          ) : null}
        </Column>
        <Switch
          value={value}
          enabled={!disabled}
          colors={{ checkedTrackColor: tone, checkedBorderColor: tone, checkedThumbColor: c.primaryForeground }}
        />
      </Row>
    </NativeHost>
  );
}
