import { type SFSymbol, SymbolView } from "expo-symbols";
import { useEffect } from "react";
import { type ColorValue, StyleSheet, View } from "react-native";
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { tick } from "@/lib/haptics";
import { useReduceMotion } from "@/lib/motion";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export type RatingGlyph = { empty: SFSymbol; full: SFSymbol; noun: string };

/** Mark pairs from SF Symbols; any outline + fill pair works. */
export const ratingGlyphs = {
  star: { empty: "star", full: "star.fill", noun: "stars" },
  glass: { empty: "wineglass", full: "wineglass.fill", noun: "glasses" },
  drop: { empty: "drop", full: "drop.fill", noun: "drops" },
  heart: { empty: "heart", full: "heart.fill", noun: "hearts" },
  circle: { empty: "circle", full: "circle.fill", noun: "circles" },
} satisfies Record<string, RatingGlyph>;

export type RatingInputProps = {
  /** 0 is not rated yet. */
  value: number;
  /** Called on each new step while scrubbing, so a caption can follow. */
  onChange: (value: number) => void;
  /** The question, for VoiceOver: "Overall". */
  accessibilityLabel: string;
  max?: number;
  glyph?: RatingGlyph;
  /** Half steps: the left half of a mark sets n − 0.5. */
  half?: boolean;
  size?: number;
  gap?: number;
  tint?: ColorValue;
  /** VoiceOver's value; defaults to "4.5 of 5 stars". */
  describe?: (value: number) => string;
};

const STAGGER = 25;

/** A row of marks set by a tap or by dragging across them, one tick per step; one adjustable element for VoiceOver. */
export function RatingInput({
  value,
  onChange,
  accessibilityLabel,
  max = 5,
  glyph = ratingGlyphs.star,
  half = false,
  size = 32,
  gap = 8,
  tint,
  describe,
}: RatingInputProps) {
  const c = useThemeColors();
  const color = tint ?? c.primary;
  const reduceMotion = useReduceMotion();
  const step = half ? 0.5 : 1;
  const pitch = size + gap;
  const level = useSharedValue(value);
  // Where a tap started the fill from, so the marks between fill one after another; -1 while scrubbing.
  const from = useSharedValue(-1);

  useEffect(() => {
    if (level.value !== value) {
      from.value = -1;
      level.value = value;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const valueAt = (x: number) => {
    "worklet";
    const raw = (x + gap / 2) / pitch;
    return Math.min(max, Math.max(step, Math.ceil(raw / step) * step));
  };
  const set = (next: number, tapped: boolean) => {
    "worklet";
    if (next === level.value) return;
    from.value = tapped ? level.value : -1;
    level.value = next;
    scheduleOnRN(tick);
    scheduleOnRN(onChange, next);
  };

  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-12, 12],
    onActivate: (e) => {
      "worklet";
      set(valueAt(e.x), false);
    },
    onUpdate: (e) => {
      "worklet";
      set(valueAt(e.x), false);
    },
  });
  const tap = useTapGesture({
    maxDistance: 12,
    onActivate: (e) => {
      "worklet";
      set(valueAt(e.x), true);
    },
  });
  const gesture = useCompetingGestures(pan, tap);

  const said = describe ? describe(value) : value === 0 ? "Not rated" : `${value} of ${max} ${glyph.noun}`;
  const marks = Array.from({ length: max }, (_, i) => i);
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: said }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => {
        const up = e.nativeEvent.actionName === "increment";
        const next = up ? value + step : value - step;
        // Decrement stops at the lowest rating and leaves "Not rated" alone.
        if (!up && next < step) return;
        const clamped = Math.min(max, Math.max(step, next));
        if (clamped !== value) onChange(clamped);
      }}
      style={styles.frame}
    >
      <GestureDetector gesture={gesture}>
        <View style={[styles.row, { gap, paddingVertical: Math.max(6, (44 - size) / 2) }]}>
          {marks.map((i) => (
            <Mark
              key={i}
              index={i}
              level={level}
              from={from}
              size={size}
              glyph={glyph}
              color={color}
              reduceMotion={reduceMotion}
            />
          ))}
        </View>
      </GestureDetector>
    </View>
  );
}

type MarkProps = {
  index: number;
  level: SharedValue<number>;
  from: SharedValue<number>;
  size: number;
  glyph: RatingGlyph;
  color: ColorValue;
  reduceMotion: boolean;
};

function Mark({ index, level, from, size, glyph, color, reduceMotion }: MarkProps) {
  const fill = useSharedValue(Math.min(1, Math.max(0, level.value - index)));
  const scale = useSharedValue(1);

  useAnimatedReaction(
    () => level.value,
    (now, before) => {
      if (before === null || now === before) return;
      const target = Math.min(1, Math.max(0, now - index));
      // A tap upward fills the marks between in order, left to right.
      const delay = !reduceMotion && from.value >= 0 && now > from.value ? Math.max(0, index - Math.floor(from.value)) * STAGGER : 0;
      fill.value = delay > 0 ? withDelay(delay, withTiming(target, { duration: 0 })) : target;
      if (!reduceMotion && index === Math.ceil(now) - 1) {
        scale.value = withDelay(
          delay,
          withSequence(
            withTiming(1.2, { duration: 90, easing: Easing.out(Easing.quad) }),
            withSpring(1, { dampingRatio: 0.55, duration: 320 }),
          ),
        );
      }
    },
  );

  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const clip = useAnimatedStyle(() => ({ width: size * fill.value }));
  return (
    <Animated.View style={[{ width: size, height: size }, pop]}>
      <SymbolView {...symbolProps(glyph.empty)} size={size} tintColor={color} style={{ width: size, height: size }} />
      <Animated.View style={[styles.clip, { height: size }, clip]}>
        <SymbolView {...symbolProps(glyph.full)} size={size} tintColor={color} style={{ width: size, height: size }} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  frame: { alignSelf: "flex-start" },
  row: { flexDirection: "row", alignItems: "center" },
  clip: { position: "absolute", left: 0, top: 0, overflow: "hidden" },
});
