import { Gauge, HStack, ProgressView, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import {
  accessibilityElement,
  accessibilityLabel,
  accessibilityValue,
  Animation,
  animation,
  font,
  foregroundStyle,
  gaugeStyle,
  labelsHidden,
  monospacedDigit,
  progressViewStyle,
  tint,
} from "@expo/ui/swift-ui/modifiers";

import { useThemeColors } from "@/lib/theme";

import { NativeHost } from "./NativeHost";
import type { MeterProps } from "./types";

const GAUGE_STYLE = { capacity: "linearCapacity", ring: "circular", ringCapacity: "circularCapacity" } as const;

/** A native progress bar or gauge whose VoiceOver value is the person's words, not "40 percent". */
export function Meter({
  value = 0,
  min = 0,
  max = 1,
  label,
  valueText,
  kind = "bar",
  ringText,
  minLabel,
  maxLabel,
  color,
  timer,
  bare,
}: MeterProps) {
  const c = useThemeColors();
  const tone = color ?? c.primary;
  const clamped = Math.min(Math.max(value, min), max);
  const share = max > min ? (clamped - min) / (max - min) : 0;
  const shown = valueText ?? `${Math.round(share * 100)}%`;
  // A timer bar's value is the time left, which only SwiftUI knows; it reads it as a percentage.
  const spoken = [accessibilityLabel(label), ...(timer && !valueText ? [] : [accessibilityValue(shown)])];
  const oneElement = [accessibilityElement("combine"), ...spoken];
  const quiet = [font({ size: 13 }), foregroundStyle(c.mutedForeground), monospacedDigit()];

  if (kind === "bar") {
    const bar = (
      <ProgressView
        value={timer ? undefined : share}
        timerInterval={timer ? { lower: timer.from, upper: timer.to } : undefined}
        modifiers={[
          progressViewStyle("linear"),
          tint(tone),
          animation(Animation.smooth(), share),
          // A timer bar draws its own time label under the bar; the screen shows the time already.
          ...(bare ? [labelsHidden(), ...spoken] : []),
        ]}
      />
    );
    return (
      <NativeHost matchContents={{ vertical: true }} style={{ width: "100%" }}>
        {bare ? (
          bar
        ) : (
          <VStack alignment="leading" spacing={8} modifiers={oneElement}>
            <HStack alignment="firstTextBaseline">
              <Text modifiers={[font({ size: 15, weight: "semibold" }), foregroundStyle(c.foreground)]}>{label}</Text>
              <Spacer />
              <Text modifiers={[font({ size: 15 }), foregroundStyle(c.mutedForeground), monospacedDigit()]}>
                {timer && !valueText ? <Text timerInterval={{ lower: timer.from, upper: timer.to }} countsDown /> : shown}
              </Text>
            </HStack>
            {bar}
          </VStack>
        )}
      </NativeHost>
    );
  }

  const ring = kind !== "capacity";
  return (
    <NativeHost matchContents={ring ? true : { vertical: true }} style={ring ? undefined : { width: "100%" }}>
      <Gauge
        value={clamped}
        min={min}
        max={max}
        currentValueLabel={<Text modifiers={[font({ size: ring ? 15 : 13, weight: "semibold" }), monospacedDigit()]}>{ringText ?? shown}</Text>}
        minimumValueLabel={minLabel ? <Text modifiers={quiet}>{minLabel}</Text> : undefined}
        maximumValueLabel={maxLabel ? <Text modifiers={quiet}>{maxLabel}</Text> : undefined}
        modifiers={[gaugeStyle(GAUGE_STYLE[kind]), tint(tone), animation(Animation.smooth(), share), ...oneElement]}
      >
        <Text modifiers={[font({ size: 15, weight: "semibold" }), foregroundStyle(c.foreground)]}>{label}</Text>
      </Gauge>
    </NativeHost>
  );
}
