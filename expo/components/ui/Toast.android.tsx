import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AccessibilityInfo, AppState, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  ReduceMotion,
  useAnimatedKeyboard,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";

import { tick } from "@/lib/haptics";
import { useMaterial } from "@/lib/material";
import { project, tempo, useReduceMotion } from "@/lib/motion";
import { space, useThemeColors } from "@/lib/theme";
import { useClaimedToastClearance } from "@/lib/toast-clearance";

import type { ToastOptions } from "./Toast";

export { useToastClearance } from "@/lib/toast-clearance";
export type { ToastAction, ToastOptions } from "./Toast";

type Item = ToastOptions & { id: number; duration: number };
type Snapshot = { item: Item | null; waiting: number; leaving: boolean };

// A toast that a newer one replaces still stays this long, so it can be read.
const MIN_HOLD = 1200;
const ENTER = { dampingRatio: 1, duration: tempo.card };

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
  return (
    <View key={item.id} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <Snackbar item={item} superseded={waiting > 0} leaving={leaving} bottomOffset={lifted} onGone={advance} />
    </View>
  );
}

type SnackbarProps = {
  item: Item;
  superseded: boolean;
  leaving: boolean;
  bottomOffset: number;
  onGone: (id: number) => void;
};

/**
 * A Material 3 snackbar: inverse surface, one optional text action, rising from the bottom edge.
 *
 * It swipes away sideways, fading as it goes, the way Android snackbars do. Material snackbars carry no icon,
 * so `symbol` is not drawn.
 */
function Snackbar({ item, superseded, leaving, bottomOffset, onGone }: SnackbarProps) {
  const c = useThemeColors();
  const m = useMaterial();
  const insets = useSafeAreaInsets();
  const { width: screen } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const keyboard = useAnimatedKeyboard();
  const [height, setHeight] = useState(0);
  const shownAt = useRef(Date.now());
  // Just past the bottom edge, so all of the enter and exit travel is seen.
  // Read when the toast leaves: the height is not known on the render that schedules the countdown.
  const tall = useSharedValue(0);
  // Read when the snackbar leaves: the clearance can change while it is up, after the countdown was scheduled.
  const lift = useSharedValue(bottomOffset);
  useEffect(() => {
    lift.value = bottomOffset;
  }, [bottomOffset, lift]);
  const D = item.duration;
  const surface = m?.inverseSurface ?? c.foreground;
  const onSurface = m?.inverseOnSurface ?? c.background;
  const accent = m?.inversePrimary ?? c.primary;

  const x = useSharedValue(0);
  const y = useSharedValue(reduceMotion ? 0 : 1000);
  const fade = useSharedValue(reduceMotion ? 0 : 1);
  const progress = useSharedValue(1);
  const touching = useSharedValue(false);
  const away = useSharedValue(false);
  const reader = useSharedValue(false);
  const gone = useSharedValue(false);

  const finish = () => onGone(item.id);

  const leave = (velocityX: number) => {
    "worklet";
    if (gone.value) return;
    gone.value = true;
    cancelAnimation(progress);
    if (reduceMotion) {
      fade.value = withTiming(0, { duration: 150, reduceMotion: ReduceMotion.Never }, () => scheduleOnRN(finish));
      return;
    }
    if (x.value !== 0 || velocityX !== 0) {
      const side = x.value + project(velocityX) >= 0 ? 1 : -1;
      x.value = withSpring(side * screen, { dampingRatio: 1, duration: 300, velocity: velocityX }, () =>
        scheduleOnRN(finish),
      );
      return;
    }
    y.value = withTiming(tall.value + insets.bottom + lift.value + 12, { duration: 250, easing: Easing.in(Easing.cubic) }, () => scheduleOnRN(finish));
  };

  // Reanimated ends animations at once under Reduce Motion by default, which would end the toast.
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
    AccessibilityInfo.announceForAccessibility(
      item.action ? `${item.message}. ${item.action.label} available.` : item.message,
    );
    if (reduceMotion) fade.value = withTiming(1, { duration: 150, reduceMotion: ReduceMotion.Never });
    scheduleOnUI(run);
    const appState = AppState.addEventListener("change", (state) => {
      away.value = state !== "active";
      scheduleOnUI(run);
    });
    if (!item.action) return () => appState.remove();
    const applyReader = (on: boolean) => {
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

  const pan = usePanGesture({
    activeOffsetX: [-8, 8],
    failOffsetY: [-12, 12],
    onBegin: () => {
      "worklet";
      if (gone.value) return;
      touching.value = true;
      cancelAnimation(progress);
    },
    onUpdate: (e) => {
      "worklet";
      if (gone.value) return;
      x.value = e.translationX;
    },
    onDeactivate: (e) => {
      "worklet";
      if (gone.value) return;
      if (Math.abs(x.value + project(e.velocityX)) > screen * 0.5) leave(e.velocityX);
      else x.value = withSpring(0, { ...ENTER, velocity: e.velocityX });
    },
    onFinalize: () => {
      "worklet";
      touching.value = false;
      run();
    },
  });

  // Fades out between 10% and 60% of the width as it is swiped, as Material's swipe-to-dismiss does.
  const motion = useAnimatedStyle(() => ({
    opacity: fade.value * interpolate(Math.abs(x.value), [screen * 0.1, screen * 0.6], [1, 0], Extrapolation.CLAMP),
    transform: [
      { translateX: x.value },
      { translateY: y.value - Math.max(0, keyboard.height.value - insets.bottom) },
    ],
  }));

  const act = () => {
    if (gone.value || !item.action) return;
    tick();
    item.action.onPress();
    scheduleOnUI(leave, 0);
  };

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
                  { name: "dismiss", label: "Dismiss" },
                ]
              : [{ name: "dismiss", label: "Dismiss" }]
          }
          onAccessibilityAction={(e) => (e.nativeEvent.actionName === "dismiss" ? scheduleOnUI(leave, 0) : act())}
        >
          <View style={[styles.snackbar, { backgroundColor: surface, paddingRight: item.action ? 8 : 16 }]}>
            <Text style={[styles.message, { color: onSurface }]} numberOfLines={2}>
              {item.message}
            </Text>
            {item.action ? (
              <Pressable
                onPress={act}
                hitSlop={4}
                android_ripple={{ color: `${accent.slice(0, 7)}1a` }}
                style={styles.action}
              >
                <Text style={[styles.actionLabel, { color: accent }]}>{item.action.label}</Text>
              </Pressable>
            ) : null}
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, justifyContent: "flex-end", paddingHorizontal: 12 },
  // Capped and centred, so the toast stays a toast on tablets and in landscape.
  slot: { width: "100%", maxWidth: 600, alignSelf: "center" },
  // Material 3 snackbar: 4 dp corners, level 3 elevation, 48 dp for one line and 68 dp for two.
  snackbar: {
    minHeight: 48,
    borderRadius: 4,
    elevation: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingLeft: 16,
  },
  message: { flex: 1, fontSize: 14, lineHeight: 20, paddingVertical: 14 },
  action: { height: 40, borderRadius: 20, overflow: "hidden", justifyContent: "center", paddingHorizontal: 12 },
  actionLabel: { fontSize: 14, lineHeight: 20, fontWeight: "500", letterSpacing: 0.1 },
});
