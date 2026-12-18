import { useEffect, useRef } from "react";

import type { OSActionHandler, OSConfig, OSInvocation } from "./os.types";

type ActionInvocation = Extract<OSInvocation, { kind: "action" }>;

const handlers = new Set<OSActionHandler>();
// An action can arrive before any screen registers a handler (a cold start).
const waiting: ActionInvocation[] = [];
let routes = new Set<string>();
let markPublished: () => void;
const published = new Promise<void>((resolve) => (markPublished = resolve));

export function rememberPublished(config: OSConfig) {
  const next = new Set<string>();
  config.quickActions?.forEach((q) => next.add(q.route));
  if (config.controls?.open?.route) next.add(config.controls.open.route);
  routes = next;
  markPublished();
}

/** Resolves true only for a route the app published itself; the system never chooses where the app goes. */
export async function isPublishedRoute(route: string): Promise<boolean> {
  await published;
  return routes.has(route);
}

export function deliverAction(invocation: ActionInvocation) {
  if (handlers.size === 0) {
    waiting.push(invocation);
    return;
  }
  for (const handler of handlers) {
    handler(invocation.id, { source: invocation.source, value: invocation.value });
  }
}

/** Handles the action ids the system delivers. Returns the unsubscribe. */
export function onOSAction(handler: OSActionHandler): () => void {
  handlers.add(handler);
  for (const invocation of waiting.splice(0)) {
    handler(invocation.id, { source: invocation.source, value: invocation.value });
  }
  return () => {
    handlers.delete(handler);
  };
}

/** `onOSAction` for a component's lifetime; the latest `handler` always runs. */
export function useOSAction(handler: OSActionHandler) {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => onOSAction((id, context) => latest.current(id, context)), []);
}
