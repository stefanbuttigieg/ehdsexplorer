import { type SFSymbol, SymbolView } from "expo-symbols";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AccessibilityInfo, AppState, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, GestureHandlerRootView, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedKeyboard,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";
import Svg, { Circle } from "react-native-svg";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";

import { tick } from "@/lib/haptics";
import { project, rubberband, tempo, useReduceMotion } from "@/lib/motion";
import { symbolProps } from "@/lib/symbols";
import { useClaimedToastClearance } from "@/lib/toast-clearance";
import { radius, space, useThemeColors } from "@/lib/theme";

import { GlassSurface } from "./GlassSurface";

export { useToastClearance } from "@/lib/toast-clearance";

export type ToastAction = { label: string; onPress: () => void };

export type ToastOptions = {
  /** One short line, past tense: "Sumatriptan logged". */
  message: string;
  /** SF Symbol before the message. An action's countdown takes its place. */
  symbol?: SFSymbol;
  /** A way back, such as Undo. The toast then shows a countdown and, while VoiceOver is on, waits to be dismissed. */
  action?: ToastAction;
  /** Milliseconds on screen: 4000 by default, 6000 with an action. */
  duration?: number;
};

type Item = ToastOptions & { id: number; duration: number };
type Snapshot = { item: Item | null; waiting: number; leaving: boolean };

// A toast that a newer one replaces still stays this long, so it can be read.
const MIN_HOLD = 1200;
const ENTER = { dampingRatio: 1, duration: tempo.card };
const RING = { size: 26, r: 11, stroke: 2.25 };
const CIRCUMFERENCE = 2 * Math.PI * RING.r;

let snapshot: Snapshot = { item: null, waiting: 0, leaving: false };
const queue: Item[] = [];
const listeners = new Set<() => void>();
let nextId = 1;

function publish(next: Partial<Snapshot>) {
  snapshot = { ...snapshot, ...next, waiting: queue.length };
  for (const notify of listeners) notify();
}
function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
const read = () => snapshot;

function show(options: ToastOptions): number {
  const item: Item = { ...options, id: nextId++, duration: options.duration ?? (options.action ? 6000 : 4000) };
  if (snapshot.item) {
    queue.push(item);
    publish({});
  } else {
    publish({ item, leaving: false });
  }
  return item.id;
}

/** Dismisses the toast on screen, or the one with `id` wherever it is in the queue. */
function dismiss(id?: number) {
  if (snapshot.item && (id === undefined || snapshot.item.id === id)) {
    publish({ leaving: true });
    return;
  }
  const at = queue.findIndex((q) => q.id === id);
  if (at >= 0) {
    queue.splice(at, 1);
    publish({});
  }
}

function advance(id: number) {
  if (snapshot.item?.id !== id) return;
  publish({ item: queue.shift() ?? null, leaving: false });
}

const toast = { show, dismiss };

/** `show()` a confirmation, with an optional Undo; one shows at a time and later ones wait their turn. */
export function useToast() {
  return toast;
}

/** Mounted once, last in the root layout. Toasts clear whatever called `useToastClearance`; `bottomOffset` is the gap above that. */
export function ToastHost({ bottomOffset = space.stack }: { bottomOffset?: number }) {
  const { item, waiting, leaving } = useSyncExternalStore(subscribe, read, read);
  const lifted = useClaimedToastClearance() + bottomOffset;
  if (!item) return null;
  const view = (
    <ToastView item={item} superseded={waiting > 0} leaving={leaving} bottomOffset={lifted} onGone={advance} />
  );
  if (Platform.OS === "ios") {
    // A fresh overlay per toast joins the window above whatever sheet is presented now; a lasting one stays under it.
    return (
      <FullWindowOverlay key={item.id} unstable_accessibilityContainerViewIsModal={false}>
        {/* The overlay is its own native window, outside the root layout's gesture root. */}
        <GestureHandlerRootView pointerEvents="box-none" style={StyleSheet.absoluteFill}>
          {view}
        </GestureHandlerRootView>
      </FullWindowOverlay>
    );
  }
  return (
    <View key={item.id} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {view}
    </View>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type ToastViewProps = {
  item: Item;
  superseded: boolean;
  leaving: boolean;
  bottomOffset: number;
  onGone: (id: number) => void;
};

function ToastView({ item, superseded, leaving, bottomOffset, onGone }: ToastViewProps) {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const keyboard = useAnimatedKeyboard();
  const [height, setHeight] = useState(0);
  const [readerOn, setReaderOn] = useState(false);
  const [seconds, setSeconds] = useState(Math.ceil(item.duration / 1000));
  const shownAt = useRef(Date.now());
  // Read when the toast leaves: the height is not known on the render that schedules the countdown.
  const tall = useSharedValue(0);
  // Read when the toast leaves: the clearance can change while the toast is up, after the countdown was scheduled.
  const lift = useSharedValue(bottomOffset);
  useEffect(() => {
    lift.value = bottomOffset;
  }, [bottomOffset, lift]);
  const D = item.duration;

  const y = useSharedValue(reduceMotion ? 0 : 1000);
  const fade = useSharedValue(reduceMotion ? 0 : 1);
  const progress = useSharedValue(1);
  const touching = useSharedValue(false);
  const away = useSharedValue(false);
  const reader = useSharedValue(false);
  const gone = useSharedValue(false);

  const finish = () => onGone(item.id);

  const leave = (velocity: number) => {
    "worklet";
    if (gone.value) return;
    gone.value = true;
    cancelAnimation(progress);
    if (reduceMotion) {
      fade.value = withTiming(0, { duration: 150, reduceMotion: ReduceMotion.Never }, () => scheduleOnRN(finish));
      return;
    }
    // Just past the bottom edge, so all of the exit travel is seen.
    const offscreen = tall.value + insets.bottom + lift.value + 12;
    y.value =
      velocity > 0
        ? withSpring(offscreen, { dampingRatio: 1, duration: 300, velocity }, () => scheduleOnRN(finish))
        : withTiming(offscreen, { duration: 280, easing: Easing.in(Easing.cubic) }, () => scheduleOnRN(finish));
  };

  // Reanimated ends animations at once under Reduce Motion by default, which would end the countdown and the toast.
  const run = () => {
    "worklet";
    cancelAnimation(progress);
    if (gone.value || touching.value || away.value || reader.value) return;
    progress.value = withTiming(
      0,
      { duration: progress.value * D, easing: Easing.linear, reduceMotion: ReduceMotion.Never },
      (finished) => {
        if (finished) leave(0);
      },
    );
  };

  useEffect(() => {
    const spoken = item.action ? `${item.message}. ${item.action.label} available.` : item.message;
    // Queued behind what VoiceOver is saying; the web has only the plain call.
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibilityWithOptions(spoken, { queue: true });
    else AccessibilityInfo.announceForAccessibility(spoken);
    if (reduceMotion) fade.value = withTiming(1, { duration: 150, reduceMotion: ReduceMotion.Never });
    scheduleOnUI(run);
    const appState = AppState.addEventListener("change", (state) => {
      away.value = state !== "active";
      scheduleOnUI(run);
    });
    // react-native-web always reports a screen reader, which would hold every toast with an action on screen for good.
    if (!item.action || Platform.OS === "web") return () => appState.remove();
    const applyReader = (on: boolean) => {
      setReaderOn(on);
      reader.value = on;
      scheduleOnUI(run);
    };
    AccessibilityInfo.isScreenReaderEnabled().then(applyReader);
    const screenReader = AccessibilityInfo.addEventListener("screenReaderChanged", applyReader);
    return () => {
      appState.remove();
      screenReader.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (leaving) scheduleOnUI(leave, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving]);

  useEffect(() => {
    if (!superseded) return;
    const wait = setTimeout(() => scheduleOnUI(leave, 0), Math.max(0, MIN_HOLD - (Date.now() - shownAt.current)));
    return () => clearTimeout(wait);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [superseded]);

  useAnimatedReaction(
    () => Math.ceil((progress.value * D) / 1000),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setSeconds, now);
    },
  );

  const pan = usePanGesture({
    activeOffsetY: [-6, 6],
    onBegin: () => {
      "worklet";
      if (gone.value) return;
      touching.value = true;
      cancelAnimation(progress);
    },
    onUpdate: (e) => {
      "worklet";
      if (gone.value) return;
      y.value = e.translationY > 0 ? e.translationY : rubberband(e.translationY, 120);
    },
    onDeactivate: (e) => {
      "worklet";
      if (gone.value) return;
      if (y.value + project(e.velocityY) > height * 0.6) leave(e.velocityY);
      else y.value = withSpring(0, { ...ENTER, velocity: e.velocityY });
    },
    onFinalize: () => {
      "worklet";
      touching.value = false;
      run();
    },
  });

  const motion = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [{ translateY: y.value - Math.max(0, keyboard.height.value - insets.bottom) }],
  }));
  const ring = useAnimatedProps(() => ({ strokeDashoffset: CIRCUMFERENCE * (1 - progress.value) }));

  const act = () => {
    if (gone.value || !item.action) return;
    tick();
    item.action.onPress();
    scheduleOnUI(leave, 0);
  };

  const countdown = item.action && !readerOn;
  return (
    <View pointerEvents="box-none" style={styles.stage}>
      <GestureDetector gesture={pan}>
        <Animated.View
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            // Rises once its height is known, from just below the edge.
            if (height === 0 && !reduceMotion) {
              y.value = h + insets.bottom + bottomOffset + 12;
              y.value = withSpring(0, ENTER);
            }
            tall.value = h;
            setHeight(h);
          }}
          style={[styles.slot, { marginBottom: insets.bottom + bottomOffset }, motion]}
          accessible
          accessibilityLabel={item.message}
          accessibilityHint={item.action ? `Double-tap to ${item.action.label.toLowerCase()}.` : undefined}
          accessibilityActions={
            item.action
              ? [
                  { name: "activate", label: item.action.label },
                  { name: "magicTap", label: item.action.label },
                  { name: "escape", label: "Dismiss" },
                ]
              : [{ name: "escape", label: "Dismiss" }]
          }
          onAccessibilityAction={(e) => (e.nativeEvent.actionName === "escape" ? scheduleOnUI(leave, 0) : act())}
        >
          <GlassSurface style={styles.capsule}>
            <View style={styles.row}>
              {countdown ? (
                <View style={styles.ring}>
                  <Svg width={RING.size} height={RING.size} style={styles.ringArc}>
                    <Circle
                      cx={RING.size / 2}
                      cy={RING.size / 2}
                      r={RING.r}
                      stroke={c.foreground}
                      strokeOpacity={0.14}
                      strokeWidth={RING.stroke}
                      fill="none"
                    />
                    <AnimatedCircle
                      cx={RING.size / 2}
                      cy={RING.size / 2}
                      r={RING.r}
                      stroke={c.primary}
                      strokeWidth={RING.stroke}
                      strokeLinecap="round"
                      strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                      fill="none"
                      animatedProps={ring}
                    />
                  </Svg>
                  <Text style={[styles.seconds, { color: c.foreground }]} allowFontScaling={false}>
                    {seconds}
                  </Text>
                </View>
              ) : item.symbol ? (
                <SymbolView {...symbolProps(item.symbol)} size={22} tintColor={c.foreground} style={styles.symbol} />
              ) : null}
              <Text style={[styles.message, { color: c.foreground }]} numberOfLines={2}>
                {item.message}
              </Text>
              {item.action ? (
                <Pressable onPress={act} hitSlop={8} style={styles.action}>
                  <Text style={[styles.actionLabel, { color: c.primary }]}>{item.action.label}</Text>
                </Pressable>
              ) : null}
            </View>
          </GlassSurface>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, justifyContent: "flex-end", paddingHorizontal: space.margin },
  // Capped and centred, so the toast stays a toast on tablets and in landscape.
  slot: { width: "100%", maxWidth: 640, alignSelf: "center" },
  capsule: { alignSelf: "stretch", borderRadius: radius.hero, padding: 0 },
  row: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: space.item,
    paddingLeft: space.inset,
    paddingRight: space.inline,
    paddingVertical: space.stack,
  },
  ring: { width: RING.size, height: RING.size, alignItems: "center", justifyContent: "center" },
  ringArc: { position: "absolute", transform: [{ rotate: "-90deg" }] },
  seconds: { fontSize: 12, fontWeight: "600", fontVariant: ["tabular-nums"] },
  symbol: { width: 26, height: 26 },
  message: { flex: 1, fontSize: 17, lineHeight: 22, fontWeight: "500" },
  action: { minHeight: 44, justifyContent: "center", paddingHorizontal: space.item },
  actionLabel: { fontSize: 17, lineHeight: 22, fontWeight: "600" },
});
