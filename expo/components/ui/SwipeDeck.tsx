import { type ReactNode, type Ref, type RefObject, useEffect, useImperativeHandle, useRef, useState } from "react";
import { AccessibilityInfo, type LayoutChangeEvent, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";

import { impact, tick } from "@/lib/haptics";
import { project, tempo, useReduceMotion } from "@/lib/motion";
import { radius as themeRadius, space, useAppColorScheme, useThemeColors } from "@/lib/theme";

export type SwipeDirection = "left" | "right";

export type SwipeDeckHandle = {
  /** Throws the top card, as a button beside the deck would. */
  swipe: (direction: SwipeDirection) => void;
  /** Pulls the top card a little way and lets it spring back: a hint that it can be swiped. */
  nudge: (direction: SwipeDirection) => void;
};

export type SwipeDeckProps<T> = {
  data: readonly T[];
  keyExtractor: (item: T, index: number) => string;
  renderCard: (item: T, index: number) => ReactNode;
  onSwipe?: (item: T, direction: SwipeDirection, index: number) => void;
  /** What each direction means, shown on the card past half the commit distance and offered to VoiceOver. */
  labels: Record<SwipeDirection, string>;
  accessibilityLabel: string;
  describe: (item: T) => string;
  /** Shown when every card has been swiped. */
  empty?: ReactNode;
  corner?: number;
  ref?: Ref<SwipeDeckHandle>;
};

type CardControl = { swipe: (d: SwipeDirection) => void; nudge: (d: SwipeDirection) => void };

const COMMIT = 0.3;
const THROW = 1.5;

/** One card at rest; the next shows underneath only while the top one is dragged. Release velocity carries into the throw. */
export function SwipeDeck<T>({
  data,
  keyExtractor,
  renderCard,
  onSwipe,
  labels,
  accessibilityLabel,
  describe,
  empty,
  corner = themeRadius.hero,
  ref,
}: SwipeDeckProps<T>) {
  const [top, setTop] = useState(0);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const front = useSharedValue(0);
  const lift = useSharedValue(0);
  const arrive = useSharedValue(1);
  const control = useRef<CardControl | null>(null);
  const reduceMotion = useReduceMotion();

  const advance = (k: number, direction: SwipeDirection) => {
    setTop(k + 1);
    const item = data[k];
    if (item) onSwipe?.(item, direction, k);
  };
  const announce = (k: number, direction: SwipeDirection) => {
    const next = data[k + 1];
    AccessibilityInfo.announceForAccessibilityWithOptions(
      `${labels[direction]}. ${next ? `Next: ${describe(next)}` : "That was the last card."}`,
      { queue: true },
    );
  };

  useImperativeHandle(ref, () => ({
    swipe: (d) => control.current?.swipe(d),
    nudge: (d) => control.current?.nudge(d),
  }));

  const current = data[top];
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.width || height !== size.height) setSize({ width, height });
  };

  return (
    <View
      style={styles.fill}
      onLayout={onLayout}
      accessible
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: current ? `${describe(current)}, ${top + 1} of ${data.length}` : "No cards left" }}
      accessibilityActions={
        current
          ? [
              { name: "right", label: labels.right },
              { name: "left", label: labels.left },
            ]
          : []
      }
      onAccessibilityAction={(e) => {
        const d = e.nativeEvent.actionName === "right" ? "right" : "left";
        control.current?.swipe(d);
        announce(top, d);
      }}
    >
      {!current && empty ? <View style={styles.empty}>{empty}</View> : null}
      {size.width > 0
        ? data.map((item, k) =>
            k < top - 2 || k > top + 1 ? null : (
              <DeckCard
                key={keyExtractor(item, k)}
                k={k}
                isTop={k === top}
                front={front}
                lift={lift}
                arrive={arrive}
                width={size.width}
                height={size.height}
                corner={corner}
                labels={labels}
                reduceMotion={reduceMotion}
                control={k === top ? control : undefined}
                onThrown={advance}
              >
                {renderCard(item, k)}
              </DeckCard>
            ),
          )
        : null}
    </View>
  );
}

type DeckCardProps = {
  k: number;
  isTop: boolean;
  front: SharedValue<number>;
  lift: SharedValue<number>;
  /** The new top card's growth to full size, carried on from wherever the drag left it. */
  arrive: SharedValue<number>;
  width: number;
  height: number;
  corner: number;
  labels: Record<SwipeDirection, string>;
  reduceMotion: boolean;
  control?: RefObject<CardControl | null>;
  onThrown: (k: number, direction: SwipeDirection) => void;
  children: ReactNode;
};

function DeckCard({
  k,
  isTop,
  front,
  lift,
  arrive,
  width,
  height,
  corner,
  labels,
  reduceMotion,
  control,
  onThrown,
  children,
}: DeckCardProps) {
  const colors = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const low = useSharedValue(false);
  const armed = useSharedValue(0);
  const commit = width * COMMIT;

  // The next card takes over the moment a throw commits, so it can be grabbed while this one is still flying.
  const fly = (d: number, velocityX: number, velocityY: number) => {
    "worklet";
    front.value = k + 1;
    arrive.value = reduceMotion ? 1 : lift.value;
    if (!reduceMotion) arrive.value = withSpring(1, { dampingRatio: 1, duration: tempo.card });
    lift.value = 0;
    scheduleOnRN(onThrown, k, d > 0 ? "right" : "left");
    if (reduceMotion) {
      x.value = d * width * THROW;
      return;
    }
    const spring = { dampingRatio: 1, duration: tempo.card + 50 };
    // A spring from rest spends its speed in the first frames; a button's throw eases in so the card is seen leaving.
    x.value =
      velocityX === 0
        ? withTiming(d * width * THROW, { duration: tempo.card, easing: Easing.in(Easing.cubic) })
        : withSpring(d * width * THROW, { ...spring, velocity: velocityX });
    y.value = withSpring(y.value + project(velocityY) * 0.3, { ...spring, velocity: velocityY });
  };

  const pan = usePanGesture({
    enabled: isTop,
    minDistance: 4,
    onBegin: (e) => {
      "worklet";
      cancelAnimation(x);
      cancelAnimation(y);
      low.value = e.y > height / 2;
    },
    onUpdate: (e) => {
      "worklet";
      x.value = e.translationX;
      y.value = e.translationY;
      lift.value = Math.min(1, Math.abs(e.translationX) / commit);
      const side = Math.abs(e.translationX) > commit ? Math.sign(e.translationX) : 0;
      if (side !== armed.value) {
        armed.value = side;
        if (side !== 0) scheduleOnRN(tick);
      }
    },
    onDeactivate: (e) => {
      "worklet";
      const landing = x.value + project(e.velocityX);
      armed.value = 0;
      if (Math.abs(landing) > commit) {
        scheduleOnRN(impact);
        fly(Math.sign(landing), e.velocityX, e.velocityY);
      } else {
        const spring = { dampingRatio: 0.85, duration: tempo.card };
        x.value = withSpring(0, { ...spring, velocity: e.velocityX });
        y.value = withSpring(0, { ...spring, velocity: e.velocityY });
        lift.value = withSpring(0, { dampingRatio: 1, duration: tempo.card });
      }
    },
  });

  useEffect(() => {
    if (!control) return;
    control.current = {
      swipe: (direction) => {
        const d = direction === "right" ? 1 : -1;
        impact();
        low.value = false;
        scheduleOnUI(fly, d, 0, 0);
      },
      nudge: (direction) => {
        if (reduceMotion) return;
        const d = direction === "right" ? 1 : -1;
        low.value = false;
        const out = { dampingRatio: 1, duration: tempo.screen };
        const back = { dampingRatio: 0.85, duration: tempo.card };
        x.value = withSequence(withSpring(d * commit * 0.75, out), withSpring(0, back));
        lift.value = withSequence(withSpring(0.75, out), withSpring(0, back));
      },
    };
    return () => {
      if (control.current) control.current = null;
    };
    // Every render, so a button or VoiceOver swipe reaches the current `onSwipe` and item.
  });

  const style = useAnimatedStyle(() => {
    const depth = k - front.value;
    if (depth <= 0) {
      const grow = depth === 0 ? 0.95 + 0.05 * arrive.value : 1;
      const tilt = interpolate(x.value, [-width / 2, 0, width / 2], [-8, 0, 8], Extrapolation.EXTEND);
      const rotate = Math.max(-10, Math.min(10, tilt)) * (low.value ? -1 : 1);
      return {
        opacity: 1,
        shadowOpacity: dark ? 0.5 : 0.12,
        transform: [{ translateX: x.value }, { translateY: y.value }, { rotate: `${rotate}deg` }, { scale: grow }],
      };
    }
    return {
      // Hidden at rest; it appears with the first point of drag and grows to full size by the commit distance.
      opacity: depth === 1 ? interpolate(lift.value, [0, 0.02], [0, 1], Extrapolation.CLAMP) : 0,
      shadowOpacity: 0,
      transform: [{ translateX: 0 }, { translateY: 0 }, { rotate: "0deg" }, { scale: 0.95 + 0.05 * lift.value }],
    };
  });
  const rightLabel = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [commit * 0.5, commit], [0, 1], Extrapolation.CLAMP),
  }));
  const leftLabel = useAnimatedStyle(() => ({
    opacity: interpolate(-x.value, [commit * 0.5, commit], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        pointerEvents={isTop ? "auto" : "none"}
        style={[
          StyleSheet.absoluteFill,
          styles.card,
          { zIndex: 1000 - k, borderRadius: corner, backgroundColor: colors.card },
          style,
        ]}
      >
        <View style={[StyleSheet.absoluteFill, { borderRadius: corner, overflow: "hidden" }]}>{children}</View>
        <Animated.View style={[styles.label, styles.labelLeft, { backgroundColor: colors.primary }, rightLabel]}>
          <Text style={[styles.labelText, { color: colors.primaryForeground }]}>{labels.right}</Text>
        </Animated.View>
        <Animated.View style={[styles.label, styles.labelRight, { backgroundColor: colors.secondary }, leftLabel]}>
          <Text style={[styles.labelText, { color: colors.secondaryForeground }]}>{labels.left}</Text>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  empty: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" },
  card: { shadowColor: "#000", shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
  label: {
    position: "absolute",
    top: space.margin,
    paddingHorizontal: space.item,
    paddingVertical: space.inline + 2,
    borderRadius: 100,
  },
  labelLeft: { left: space.margin },
  labelRight: { right: space.margin },
  labelText: { fontSize: 15, fontWeight: "600" },
});
