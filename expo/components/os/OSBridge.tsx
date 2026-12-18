import { router, useRootNavigationState } from "expo-router";
import { useCallback, useEffect, useRef } from "react";

import { isPublishedRoute, useSystemInvocations } from "@/lib/os";

/**
 * Mounted once in the root layout. Opens the routes the system asks for, but only routes the app published
 * with `publishOS`, and only once navigation is ready. Actions go to `useOSAction`.
 */
export function OSBridge() {
  const ready = useRootNavigationState()?.key != null;
  const waiting = useRef<string[]>([]);

  const go = useCallback(async (route: string) => {
    if (await isPublishedRoute(route)) router.navigate(route as never);
    else console.warn(`[os] ignored a route the app never published: ${route}`);
  }, []);

  const open = useCallback(
    (route: string) => {
      if (ready) void go(route);
      else waiting.current.push(route);
    },
    [ready, go],
  );

  useEffect(() => {
    if (ready) waiting.current.splice(0).forEach((route) => void go(route));
  }, [ready, go]);

  useSystemInvocations(open);
  return null;
}
