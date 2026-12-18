import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

export type Granularity = "second" | "minute" | "hour" | number;

function nextBoundary(t: number, granularity: Granularity): number {
  if (granularity === "hour") {
    // Local hours: zones such as +5:30 are not on UTC hour boundaries.
    const d = new Date(t);
    d.setMinutes(60, 0, 0);
    return d.getTime();
  }
  const ms = granularity === "second" ? 1000 : granularity === "minute" ? 60_000 : granularity;
  return t - (t % ms) + ms;
}

/**
 * The current time for logic, re-rendering only the component that calls it: once per boundary of `granularity`,
 * aligned to the clock, and again when the app returns to the foreground. For shown time use `Countdown`/`LiveTime`.
 */
export function useNow(granularity: Granularity = "minute"): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const sync = () => {
      clearTimeout(timer);
      const t = Date.now();
      setNow((prev) => (nextBoundary(prev.getTime(), granularity) === nextBoundary(t, granularity) ? prev : new Date(t)));
      // A few ms past the boundary, so the new value is already on the other side of it.
      timer = setTimeout(sync, nextBoundary(t, granularity) - t + 5);
    };
    sync();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") sync();
      else clearTimeout(timer);
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [granularity]);
  return now;
}

/** Calls `run` once when `at` is reached: one timeout, re-armed when the app returns to the foreground. */
export function useAtTime(at: Date | undefined, run: (() => void) | undefined) {
  const latest = useRef(run);
  latest.current = run;
  const when = at?.getTime();
  useEffect(() => {
    if (when === undefined) return;
    let done = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const arm = () => {
      clearTimeout(timer);
      if (done) return;
      const left = when - Date.now();
      if (left <= 0) {
        done = true;
        latest.current?.();
        return;
      }
      // setTimeout is a 32-bit delay; re-arm for far deadlines.
      timer = setTimeout(arm, Math.min(left, 2 ** 31 - 1));
    };
    arm();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") arm();
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [when]);
}
