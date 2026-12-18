import { useEffect, useRef } from "react";
import { Text, useWindowDimensions, View, type TextStyle } from "react-native";
import Animated, {
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { tempo } from "@/lib/motion";
import { useThemeColors } from "@/lib/theme";

export type RollingNumberProps = {
  value: number;
  /** Turns the value into its text, e.g. a currency or a time; digits roll, other characters stay. */
  format?: (value: number) => string;
  /** Point size at the default text size; it scales with the person's text size. */
  size?: number;
  weight?: "regular" | "medium" | "semibold" | "bold" | "heavy" | "black";
  color?: string;
  /** A bundled display face; the system face otherwise. */
  fontFamily?: string;
  /** Sits on the number's baseline, smaller and in the secondary label color. */
  unit?: string;
  accessibilityLabel?: string;
};

const fontWeights = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  heavy: "800",
  black: "900",
} as const;

const formatNumber = (value: number) => value.toLocaleString();

// Three copies of 0–9 so a digit can roll on past 9 (or back past 0) in the direction the value moved.
const STRIP = Array.from({ length: 30 }, (_, i) => i % 10);
const roll = { dampingRatio: 1, duration: tempo.card };

type DigitProps = { digit: number; up: boolean; height: number; style: TextStyle; rollIn: boolean };

function Digit({ digit, up, height, style, rollIn }: DigitProps) {
  const rest = (d: number) => -(10 + d) * height;
  const y = useSharedValue(rest(rollIn ? 0 : digit));
  const shown = useRef(rollIn ? 0 : digit);
  useEffect(() => {
    const from = shown.current;
    shown.current = digit;
    if (from === digit) {
      y.value = rest(digit);
      return;
    }
    const wraps = up ? digit < from : digit > from;
    const target = wraps ? rest(digit + (up ? 10 : -10)) : rest(digit);
    y.value = withSpring(target, roll, (finished) => {
      "worklet";
      if (finished && wraps) y.value = -(10 + digit) * height;
    });
  }, [digit, up, height, y]);
  const column = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <View style={{ height, overflow: "hidden" }}>
      <Animated.View style={column}>
        {STRIP.map((n, i) => (
          <Text key={i} allowFontScaling={false} style={[style, { height }]}>
            {n}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

/**
 * A number that rolls its digits to each new value instead of swapping them.
 *
 * Android and web build; RollingNumber.ios.tsx uses SwiftUI's own numeric text transition.
 */
export function RollingNumber({
  value,
  format = formatNumber,
  size = 34,
  weight = "bold",
  color,
  fontFamily,
  unit,
  accessibilityLabel,
}: RollingNumberProps) {
  const theme = useThemeColors();
  const { fontScale } = useWindowDimensions();
  const mounted = useRef(false);
  const previous = useRef(value);
  const up = value >= previous.current;
  useEffect(() => {
    mounted.current = true;
    previous.current = value;
  }, [value]);
  const text = format(value);
  const chars = [...text];
  const fontSize = size * fontScale;
  const height = Math.round(fontSize * 1.2);
  const style: TextStyle = {
    fontSize,
    lineHeight: height,
    fontWeight: fontWeights[weight],
    fontVariant: ["tabular-nums"],
    color: color ?? theme.foreground,
    fontFamily,
  };
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel ?? (unit ? `${text} ${unit}` : text)}
      style={{ flexDirection: "row", alignItems: "baseline" }}
    >
      <View style={{ flexDirection: "row" }}>
        {chars.map((ch, i) => (
          // Keyed from the right, so each place keeps its column as the number grows or shrinks.
          <Animated.View key={chars.length - i} layout={LinearTransition.springify().dampingRatio(1).duration(roll.duration)} exiting={FadeOut.duration(120)}>
            {ch >= "0" && ch <= "9" ? (
              <Digit digit={Number(ch)} up={up} height={height} style={style} rollIn={mounted.current} />
            ) : (
              <Text allowFontScaling={false} style={style}>
                {ch}
              </Text>
            )}
          </Animated.View>
        ))}
      </View>
      {unit ? (
        <Text
          style={{ fontSize: Math.max(13, size * 0.45), fontWeight: "500", color: theme.mutedForeground, marginLeft: 4 }}
        >
          {unit}
        </Text>
      ) : null}
    </View>
  );
}
