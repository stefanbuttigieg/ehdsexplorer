import { useFocusEffect } from "expo-router";
import { useCallback, useSyncExternalStore } from "react";

// Whatever floats at the bottom of a screen says how tall it stands, so a toast rises above it instead of over it.
const claims = new Map<object, number>();
const listeners = new Set<() => void>();
let clearance = 0;

function recount() {
  const next = Math.max(0, ...claims.values());
  if (next === clearance) return;
  clearance = next;
  for (const notify of listeners) notify();
}
function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
const read = () => clearance;

/**
 * Called by anything pinned to the bottom of a screen (a floating action, an input bar, a tab bar): while its screen
 * is the one shown, toasts sit `height` points higher. `height` is from the bottom safe-area edge to the thing's top
 * edge. A screen left mounted behind another (an unselected tab, a screen under a pushed one) claims nothing.
 */
export function useToastClearance(height: number) {
  useFocusEffect(
    useCallback(() => {
      if (!(height > 0)) return;
      const claim = {};
      claims.set(claim, height);
      recount();
      return () => {
        claims.delete(claim);
        recount();
      };
    }, [height]),
  );
}

/** The tallest clearance claimed right now; read by `ToastHost`. */
export function useClaimedToastClearance() {
  return useSyncExternalStore(subscribe, read, read);
}
