import { Host, HStack, Text } from "@expo/ui/swift-ui";
import {
  accessibilityLabel as axLabel,
  animation,
  Animation,
  contentTransition,
  font,
  foregroundStyle,
  monospacedDigit,
} from "@expo/ui/swift-ui/modifiers";
import { useEffect, useRef } from "react";
import { useWindowDimensions } from "react-native";

import { useReduceMotion } from "@/lib/motion";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

import type { RollingNumberProps } from "./RollingNumber";

const format0 = (value: number) => value.toLocaleString();

// SwiftUI's numeric text transition only rolls when the same view also animates on the value.
export function RollingNumber({
  value,
  format = format0,
  size = 34,
  weight = "bold",
  color,
  fontFamily,
  unit,
  accessibilityLabel,
}: RollingNumberProps) {
  const theme = useThemeColors();
  const scheme = useAppColorScheme();
  const reduce = useReduceMotion();
  const { fontScale } = useWindowDimensions();
  const previous = useRef(value);
  const countsDown = value < previous.current;
  useEffect(() => {
    previous.current = value;
  }, [value]);
  const text = format(value);
  const moves = reduce ? [] : [animation(Animation.smooth({ duration: 0.45 }), value)];
  return (
    <Host matchContents colorScheme={scheme}>
      <HStack
        alignment="firstTextBaseline"
        spacing={4}
        modifiers={[...moves, ...(accessibilityLabel ? [axLabel(accessibilityLabel)] : [])]}
      >
        <Text
          modifiers={[
            font({ size: size * fontScale, weight, family: fontFamily }),
            monospacedDigit(),
            foregroundStyle(color ?? theme.foreground),
            contentTransition("numericText", { countsDown }),
            ...moves,
          ]}
        >
          {text}
        </Text>
        {unit ? (
          <Text
            modifiers={[
              font({ size: Math.max(13, size * 0.45) * fontScale, weight: "medium" }),
              foregroundStyle(theme.mutedForeground),
            ]}
          >
            {unit}
          </Text>
        ) : null}
      </HStack>
    </Host>
  );
}
