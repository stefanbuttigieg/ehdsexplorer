import AsyncStorage from "@react-native-async-storage/async-storage";
import { createElement, useEffect, useState, useSyncExternalStore } from "react";
import { AccessibilityInfo, Platform, type ScrollViewProps, Settings } from "react-native";
import { usePanGesture } from "react-native-gesture-handler";
import {
  cancelAnimation,
  type EntryExitAnimationFunction,
  ReducedMotionConfig,
  ReduceMotion,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

/** Spring durations in ms (Reanimated's perceptual `duration`), by how far the thing travels. */
export const tempo = { press: 240, card: 400, screen: 550 } as const;

// null until the system answers; Reanimated's launch-time value stands in until then.
let reduceMotion: boolean | null = null;
const listeners = new Set<() => void>();
function setReduceMotion(value: boolean) {
  if (value === reduceMotion) return;
  reduceMotion = value;
  for (const notify of listeners) notify();
}
AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
const readReduceMotion = () => reduceMotion;

/** Whether Reduce Motion is on, updated the moment the person changes it. */
export function useReduceMotion(): boolean {
  const atLaunch = useReducedMotion();
  return useSyncExternalStore(subscribe, readReduceMotion, readReduceMotion) ?? atLaunch;
}

/**
 * Keeps Reanimated's own Reduce Motion handling in step with the live setting.
 *
 * Reanimated reads the setting once at launch; mounted once in the root layout, this
 * overrides it only after the person changes the setting while the app runs.
 */
export function ReduceMotionSync() {
  const atLaunch = useReducedMotion();
  const live = useSyncExternalStore(subscribe, readReduceMotion, readReduceMotion);
  if (live === null || live === atLaunch) return null;
  return createElement(ReducedMotionConfig, { mode: live ? ReduceMotion.Always : ReduceMotion.Never });
}

/**
 * Spread on a ScrollView or FlatList that holds a field: the keyboard follows the finger down on iOS and drops on a
 * drag elsewhere (`interactive` acts as `none` on Android), and a tap on a button lands instead of only dismissing it.
 */
export const keyboardScrollProps: Pick<
  ScrollViewProps,
  "keyboardDismissMode" | "keyboardShouldPersistTaps" | "automaticallyAdjustKeyboardInsets"
> = {
  keyboardDismissMode: Platform.OS === "ios" ? "interactive" : "on-drag",
  keyboardShouldPersistTaps: "handled",
  automaticallyAdjustKeyboardInsets: true,
};

/** How far a release at `velocity` (points per second) would coast, at UIScrollView's normal deceleration. */
export function project(velocity: number, deceleration = 0.998): number {
  "worklet";
  return ((velocity / 1000) * deceleration) / (1 - deceleration);
}

/** UIScrollView-style resistance for a drag `overshoot` points past an edge of a `dimension`-point track. */
export function rubberband(overshoot: number, dimension: number, c = 0.55): number {
  "worklet";
  const x = Math.abs(overshoot);
  return Math.sign(overshoot) * (1 - 1 / ((x * c) / dimension + 1)) * dimension;
}

export function nearest(points: readonly number[], value: number): number {
  "worklet";
  let best = points[0];
  for (const p of points) if (Math.abs(p - value) < Math.abs(best - value)) best = p;
  return best;
}

export type SnapDragOptions = {
  /** Offsets the dragged thing rests at, in points; it starts at the first. */
  points: readonly number[];
  axis?: "x" | "y";
  /** Length of the track in points; sets how hard the edges resist. */
  size: number;
  duration?: number;
  onSettle?: (point: number) => void;
};

/**
 * A drag that follows the finger and settles on the point the release would coast to.
 *
 * Grabbing mid-flight picks the thing up where it is; past the first or last point the drag
 * rubber-bands; a fast release lands with a slight overshoot, a slow one settles.
 */
export function useSnapDrag({ points, axis = "y", size, duration = tempo.card, onSettle }: SnapDragOptions) {
  const offset = useSharedValue(points[0]);
  const start = useSharedValue(points[0]);
  const min = Math.min(...points);
  const max = Math.max(...points);
  const pan = usePanGesture({
    activeOffsetX: axis === "x" ? [-8, 8] : undefined,
    activeOffsetY: axis === "y" ? [-8, 8] : undefined,
    onBegin: () => {
      "worklet";
      cancelAnimation(offset);
      start.value = offset.value;
    },
    onUpdate: (e) => {
      "worklet";
      const raw = start.value + (axis === "y" ? e.translationY : e.translationX);
      offset.value =
        raw < min ? min + rubberband(raw - min, size) : raw > max ? max + rubberband(raw - max, size) : raw;
    },
    onDeactivate: (e) => {
      "worklet";
      const velocity = axis === "y" ? e.velocityY : e.velocityX;
      const target = nearest(points, offset.value + project(velocity));
      offset.value = withSpring(
        target,
        { duration, dampingRatio: Math.abs(velocity) > 600 ? 0.8 : 1, velocity },
        (finished) => {
          if (finished && onSettle) scheduleOnRN(onSettle, target);
        },
      );
    },
  });
  return { offset, pan };
}

const SEEN_KEY = "lovable.entrance.seen";
// iOS reads NSUserDefaults synchronously at launch, so the first frame already knows; elsewhere storage answers later.
const seenScreens = new Set<string>(Platform.OS === "ios" ? ((Settings.get(SEEN_KEY) as string[] | undefined) ?? []) : []);
let seenLoaded = Platform.OS === "ios";
const seenListeners = new Set<() => void>();
if (!seenLoaded) {
  AsyncStorage.getItem(SEEN_KEY)
    .then((raw) => {
      for (const key of raw ? (JSON.parse(raw) as string[]) : []) seenScreens.add(key);
    })
    .catch(() => {})
    .finally(() => {
      seenLoaded = true;
      seenListeners.forEach((l) => l());
    });
}

function onSeenLoaded(listener: () => void) {
  seenListeners.add(listener);
  return () => {
    seenListeners.delete(listener);
  };
}

/**
 * False until storage has answered which screens were already seen. The root layout holds its first frame for it,
 * so on Android and web a screen's first mount already knows whether to rise.
 */
export function useEntranceReady(): boolean {
  return useSyncExternalStore(onSeenLoaded, () => seenLoaded, () => seenLoaded);
}

function markSeen(screen: string) {
  if (seenScreens.has(screen)) return;
  seenScreens.add(screen);
  const all = [...seenScreens];
  if (Platform.OS === "ios") Settings.set({ [SEEN_KEY]: all });
  else AsyncStorage.setItem(SEEN_KEY, JSON.stringify(all)).catch(() => {});
}

const RISE = 16;
const STAGGER = 45;
const STAGGERED = 6;

function rise(delay: number): EntryExitAnimationFunction {
  return () => {
    "worklet";
    return {
      initialValues: { opacity: 0, transform: [{ translateY: RISE }] },
      animations: {
        // Opaque within the first sixth of the rise, so the motion reads as a rise and not a fade.
        opacity: withDelay(delay, withTiming(1, { duration: 120 })),
        transform: [{ translateY: withDelay(delay, withSpring(0, { dampingRatio: 1, duration: tempo.screen })) }],
      },
    };
  };
}

/**
 * `entering={enter(i)}` for a screen's blocks in reading order: a rise on its first visit per install, nothing after,
 * under Reduce Motion, or before storage has answered.
 */
export function useEntrance(screen: string): (index?: number) => EntryExitAnimationFunction | undefined {
  const reduceMotion = useReduceMotion();
  const [first] = useState(() => seenLoaded && !seenScreens.has(screen));
  useEffect(() => {
    if (seenLoaded) markSeen(screen);
  }, [screen]);
  return (index = 0) => (first && !reduceMotion ? rise(Math.min(index, STAGGERED) * STAGGER) : undefined);
}
