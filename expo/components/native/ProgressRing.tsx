import { useEffect, useId } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedProps,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import { success } from "@/lib/haptics";
import { tempo, useReduceMotion } from "@/lib/motion";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

import type { ProgressRingProps } from "./types";

const LARGE = 120;
// The lap tip's shadow is a circle 7/6 of a stroke in radius, darkest at the tip's edge, which sits 3/7 of
// the way out at every size, and clear at its rim.
const TIP_SHADOW_RADIUS = 7 / 6;
const TIP_EDGE = 3 / 7;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * A progress ring that is never blank: at zero it shows its start and the next step, and past
 * the goal it laps itself with a shadowed tip. Crossing the goal plays the success haptic.
 */
export function ProgressRing({
  progress,
  size = 64,
  label,
  caption,
  next,
  color,
  stroke = Math.max(4, Math.round(size * 0.1)),
  accessibilityLabel,
}: ProgressRingProps) {
  const theme = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const reduce = useReduceMotion();
  const tone = color ?? theme.primary;
  const r = (size - stroke) / 2;
  const mid = size / 2;
  const around = 2 * Math.PI * r;
  const p = Number.isFinite(progress) ? Math.max(0, progress) : 0;
  const shown = useSharedValue(p);

  useEffect(() => {
    shown.value = reduce ? p : withSpring(p, { dampingRatio: 1, duration: tempo.screen });
  }, [p, reduce, shown]);

  // On the drawn value, so the haptic lands as the ring closes rather than when the spring starts.
  useAnimatedReaction(
    () => shown.value >= 0.999,
    (closed, before) => {
      if (closed && before === false) scheduleOnRN(success);
    },
  );

  const overLap = useDerivedValue(() => Math.max(Math.min(shown.value - 1, 1), 0));
  // The start dot follows the drawn value, so it leaves on the frame the arc appears.
  const startDot = useAnimatedProps(() => ({ opacity: shown.value > 0 ? 0 : 1 }));
  // A dash of no length still draws its round cap, so an arc that has not started is hidden.
  const firstArc = useAnimatedProps(() => {
    const lap = Math.min(shown.value, 1);
    return { strokeDashoffset: around * (1 - lap), opacity: lap > 0 ? 1 : 0 };
  });
  const overArc = useAnimatedProps(() => ({
    strokeDashoffset: around * (1 - overLap.value),
    opacity: shown.value > 1 ? 1 : 0,
  }));
  const tip = useAnimatedProps(() => ({
    cx: mid + r * Math.cos(overLap.value * 2 * Math.PI),
    cy: mid + r * Math.sin(overLap.value * 2 * Math.PI),
    opacity: shown.value > 1 ? 1 : 0,
  }));
  const tipShadow = `progress-ring-tip-${useId()}`;
  const arc = {
    cx: mid,
    cy: mid,
    r,
    stroke: tone,
    strokeWidth: stroke,
    strokeLinecap: "round",
    strokeDasharray: `${around} ${around}`,
    fill: "none",
  } as const;

  const large = size >= LARGE;
  const empty = p === 0;
  const center = empty && next && large ? null : label;
  const valueText = empty && next ? next : [label, caption].filter(Boolean).join(" ") || `${Math.round(p * 100)}%`;

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(p, 1) * 100), text: valueText }}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width={size} height={size} style={styles.fromTop}>
          <Defs>
            <RadialGradient id={tipShadow} cx="50%" cy="50%" r="50%">
              <Stop offset={TIP_EDGE} stopColor="#000" stopOpacity={0.16} />
              <Stop offset={0.62} stopColor="#000" stopOpacity={0.08} />
              <Stop offset={0.8} stopColor="#000" stopOpacity={0.025} />
              <Stop offset={1} stopColor="#000" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={mid} cy={mid} r={r} stroke={tone} strokeOpacity={dark ? 0.28 : 0.18} strokeWidth={stroke} fill="none" />
          <AnimatedCircle {...arc} animatedProps={firstArc} />
          <AnimatedCircle r={stroke * TIP_SHADOW_RADIUS} fill={`url(#${tipShadow})`} animatedProps={tip} />
          <AnimatedCircle r={stroke / 2} fill={tone} animatedProps={tip} />
          <AnimatedCircle {...arc} animatedProps={overArc} />
          <AnimatedCircle cx={mid + r} cy={mid} r={stroke / 2} fill={tone} animatedProps={startDot} />
        </Svg>
      </View>
      <View style={[styles.center, { paddingHorizontal: stroke + 8 }]} pointerEvents="none">
        {center ? (
          <>
            <Text
              style={[
                large ? styles.value : styles.small,
                large && { fontSize: Math.min(48, size * 0.24), lineHeight: Math.min(48, size * 0.24) * 1.2 },
                { color: theme.foreground },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {center}
            </Text>
            {large && caption ? <Text style={[styles.caption, { color: theme.mutedForeground }]}>{caption}</Text> : null}
          </>
        ) : empty && next && large ? (
          <Text style={[styles.next, { color: theme.foreground }]} numberOfLines={3}>
            {next}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // A circle's stroke starts at three o'clock; a quarter turn back starts the ring at the top.
  fromTop: { transform: [{ rotate: "-90deg" }] },
  center: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" },
  value: { fontWeight: "700", fontVariant: ["tabular-nums"], letterSpacing: -1 },
  small: { fontSize: 13, fontWeight: "600", fontVariant: ["tabular-nums"] },
  caption: { fontSize: 15, fontWeight: "500", textAlign: "center" },
  next: { fontSize: 15, lineHeight: 20, fontWeight: "600", textAlign: "center" },
});
