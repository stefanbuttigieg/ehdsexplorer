import { HStack, Spacer, Stepper as NativeStepper, Text, VStack } from "@expo/ui/swift-ui";
import {
  accessibilityElement,
  accessibilityLabel,
  accessibilityValue,
  Animation,
  animation,
  contentTransition,
  font,
  foregroundStyle,
  labelsHidden,
  monospacedDigit,
} from "@expo/ui/swift-ui/modifiers";

import { tick } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";

import { NativeHost } from "./NativeHost";
import type { StepperProps } from "./types";

/** Label, the value rolling as it changes, and the system − + control: one adjustable element for VoiceOver. */
export function Stepper({ label, detail, value, min = 0, max = 99, step = 1, onChange, format = String }: StepperProps) {
  const c = useThemeColors();
  const shown = format(value);
  return (
    <NativeHost matchContents={{ vertical: true }} style={{ width: "100%" }}>
      {/* One VoiceOver element: combine keeps the stepper's adjustable action; the override drops the doubled label. */}
      <HStack spacing={12} modifiers={[accessibilityElement("combine"), accessibilityLabel(label), accessibilityValue(shown)]}>
        <VStack alignment="leading" spacing={2}>
          <Text modifiers={[font({ size: 17 }), foregroundStyle(c.foreground)]}>{label}</Text>
          {detail ? <Text modifiers={[font({ size: 15 }), foregroundStyle(c.mutedForeground)]}>{detail}</Text> : null}
        </VStack>
        <Spacer />
        <Text
          modifiers={[
            font({ size: 17, weight: "semibold" }),
            foregroundStyle(c.foreground),
            monospacedDigit(),
            contentTransition("numericText"),
            animation(Animation.snappy(), value),
          ]}
        >
          {shown}
        </Text>
        <NativeStepper
          label={label}
          value={value}
          min={min}
          max={max}
          step={step}
          onValueChange={(v) => {
            tick();
            onChange(v);
          }}
          modifiers={[labelsHidden()]}
        />
      </HStack>
    </NativeHost>
  );
}
