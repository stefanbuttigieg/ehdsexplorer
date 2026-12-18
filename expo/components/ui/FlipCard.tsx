import { type ReactNode, type Ref, useImperativeHandle, useState } from "react";
import { AccessibilityInfo, type LayoutChangeEvent, type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";

import { tick } from "@/lib/haptics";
import { project, useReduceMotion } from "@/lib/motion";
import { radius as themeRadius, useAppColorScheme, useThemeColors } from "@/lib/theme";

export type FlipCardHandle = {
  /** Turns the card over, as a tap does. */
  flip: () => void;
  /** Holds the card at `degrees` (0 front, ±180 back), as a finger would; for a scripted demo of the drag. */
  turnTo: (degrees: number) => void;
  /** Lets a scripted drag go at `velocity` degrees per second; it settles as a released finger's would. */
  release: (velocity: number) => void;
};

export type FlipCardProps = {
  front: ReactNode;
  back: ReactNode;
  /** What VoiceOver reads for each face. */
  frontLabel: string;
  backLabel: string;
  onFlip?: (showingBack: boolean) => void;
  /** Size of the card, e.g. `{ aspectRatio: 0.72 }`. */
  style?: StyleProp<ViewStyle>;
  corner?: number;
  ref?: Ref<FlipCardHandle>;
};

const PERSPECTIVE = 1000;
const SETTLE = { dampingRatio: 1, duration: 520 };

/** A card that turns over about its vertical axis, by a tap or by a drag across it that the card follows. */
export function FlipCard({ front, back, frontLabel, backLabel, onFlip, style, corner = themeRadius.hero, ref }: FlipCardProps) {
  const c = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const reduceMotion = useReduceMotion();
  const [width, setWidth] = useState(0);
  const [showingBack, setShowingBack] = useState(false);
  const turn = useSharedValue(0);
  const target = useSharedValue(0);
  // The face a drag began on, which bounds it to one turn, and the angle it picked the card up at.
  const home = useSharedValue(0);
  const grab = useSharedValue(0);

  const settled = (odd: boolean) => {
    setShowingBack(odd);
    onFlip?.(odd);
    AccessibilityInfo.announceForAccessibilityWithOptions(odd ? backLabel : frontLabel, { queue: true });
  };

  const goTo = (next: number, velocity: number) => {
    "worklet";
    const changed = Math.round(next / 180) !== Math.round(target.value / 180);
    target.value = next;
    turn.value = reduceMotion ? next : withSpring(next, { ...SETTLE, velocity });
    if (changed) scheduleOnRN(settled, Math.abs(Math.round(next / 180)) % 2 === 1);
  };

  const flip = () => {
    "worklet";
    // A tap mid-flight sends the card back to the face it left, instead of queueing another turn.
    const inFlight = Math.abs(turn.value - target.value) > 1;
    goTo(inFlight ? target.value - 180 * Math.sign(target.value - turn.value) : target.value - 180, 0);
  };

  const release = (velocity: number) => {
    "worklet";
    const reach = width > 0 ? (project(velocity * (width / 180)) / width) * 180 : 0;
    const landing = Math.round((turn.value + reach) / 180) * 180;
    goTo(Math.max(home.value - 180, Math.min(home.value + 180, landing)), velocity);
  };

  const degreesPerPoint = width > 0 ? 180 / width : 0;
  const pan = usePanGesture({
    activeOffsetX: [-8, 8],
    failOffsetY: [-12, 12],
    onBegin: () => {
      "worklet";
      cancelAnimation(turn);
      home.value = Math.round(turn.value / 180) * 180;
      grab.value = turn.value;
    },
    onUpdate: (e) => {
      "worklet";
      if (reduceMotion) return;
      // Negative turns lift the edge under the finger toward the viewer, as a page turns.
      turn.value = grab.value + e.translationX * degreesPerPoint;
    },
    onDeactivate: (e) => {
      "worklet";
      if (reduceMotion) {
        if (Math.abs(e.translationX) > 40 || Math.abs(e.velocityX) > 400) flip();
        return;
      }
      release(e.velocityX * degreesPerPoint);
    },
  });
  const tap = useTapGesture({
    maxDistance: 10,
    onActivate: () => {
      "worklet";
      flip();
    },
  });
  const gesture = useCompetingGestures(pan, tap);

  useImperativeHandle(ref, () => ({
    flip: () => scheduleOnUI(flip),
    turnTo: (degrees: number) => {
      if (reduceMotion) return;
      cancelAnimation(turn);
      if (Math.abs(turn.value - target.value) < 1) home.value = target.value;
      turn.value = degrees;
    },
    release: (velocity: number) => {
      if (reduceMotion) {
        if (Math.abs(velocity) >= 200) scheduleOnUI(flip);
        return;
      }
      scheduleOnUI(release, velocity);
    },
  }));

  // One tick as the other face comes up, whether a tap or a drag turned it.
  useAnimatedReaction(
    () => Math.round(turn.value / 180),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(tick);
    },
  );

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w !== width) setWidth(w);
  };
  return (
    <GestureDetector gesture={gesture}>
      <View
        style={style}
        onLayout={onLayout}
        accessible
        accessibilityRole="button"
        accessibilityLabel={showingBack ? backLabel : frontLabel}
        accessibilityHint="Double-tap to turn over."
        onAccessibilityTap={() => scheduleOnUI(flip)}
      >
        <Face turn={turn} offset={0} corner={corner} color={c.card} dark={dark} active={!showingBack}>
          {front}
        </Face>
        <Face turn={turn} offset={180} corner={corner} color={c.card} dark={dark} active={showingBack}>
          {back}
        </Face>
      </View>
    </GestureDetector>
  );
}

type FaceProps = {
  turn: SharedValue<number>;
  offset: number;
  corner: number;
  color: string;
  dark: boolean;
  active: boolean;
  children: ReactNode;
};

// The back is pre-rotated 180°; each face also hides past edge-on, for renderers that ignore backfaceVisibility.
function Face({ turn, offset, corner, color, dark, active, children }: FaceProps) {
  const style = useAnimatedStyle(() => {
    const angle = turn.value + offset;
    const lift = Math.abs(Math.sin((turn.value * Math.PI) / 180));
    return {
      opacity: Math.cos((angle * Math.PI) / 180) > 0 ? 1 : 0,
      shadowOpacity: (dark ? 0.45 : 0.1) * (1 - 0.5 * lift),
      // Perspective has to come first, or the turn has no depth.
      transform: [{ perspective: PERSPECTIVE }, { rotateY: `${angle}deg` }, { scale: 1 + 0.03 * lift }],
    };
  });
  return (
    <Animated.View
      style={[styles.face, { borderRadius: corner, backgroundColor: color }, style]}
      pointerEvents={active ? "auto" : "none"}
    >
      <View style={[styles.clip, { borderRadius: corner }]}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  face: {
    position: "absolute", top: 0, right: 0, bottom: 0, left: 0,
    backfaceVisibility: "hidden",
    shadowColor: "#000",
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  clip: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, overflow: "hidden" },
});
