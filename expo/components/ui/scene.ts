import { useIsFocused } from "expo-router";
import { useEffect } from "react";
import { useFrameCallback, useSharedValue, type SharedValue } from "react-native-reanimated";

import { useReduceMotion } from "@/lib/motion";

/**
 * Seconds on the UI thread for a living scene, the one clock every layer derives from.
 *
 * It runs only while its screen is focused, resumes where it paused, and under Reduce Motion
 * holds at `still`, a moment chosen to look composed. An `essential` clock keeps running under
 * Reduce Motion because its motion is the content (a breathing guide's rise and fall).
 */
export function useSceneClock(still = 0, essential = false): SharedValue<number> {
  const reduce = useReduceMotion();
  const focused = useIsFocused();
  const t = useSharedValue(still);
  const frame = useFrameCallback((f) => {
    "worklet";
    t.value += Math.min(f.timeSincePreviousFrame ?? 16, 50) / 1000;
  }, false);
  const run = focused && (essential || !reduce);
  useEffect(() => {
    if (reduce && !essential) t.value = still;
    frame.setActive(run);
  }, [run, reduce, essential, still, frame, t]);
  return t;
}

/** A repeatable random number in [0, 1) for item `i` and channel `k`, usable inside worklets. */
export function rand(i: number, k: number): number {
  "worklet";
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
