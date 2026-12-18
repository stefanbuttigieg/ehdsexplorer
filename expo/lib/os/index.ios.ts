/**
 * The app's Home Screen quick actions and, in a shell built with the `LovableControls` native module, its
 * Control Center / Lock Screen / Action button controls.
 *
 *   publishOS({
 *     quickActions: [{ id: "log", title: "Log a dose", symbol: "pills.fill", route: "/", action: "logDose" }],
 *     controls: { button: { title: "Log a dose", symbol: "pills.fill", action: "logDose" } },
 *   });
 *   useOSAction((id) => { if (id === "logDose") logDose(); });
 *
 * Publish again whenever what it says changes. Every trigger comes back as an action id to `useOSAction`, or as
 * a route that `OSBridge` (root layout) opens if the app published it. Android and web get no-ops (index.ts).
 */
import { requireOptionalNativeModule } from "expo";
import * as QuickActions from "expo-quick-actions";
import { useEffect } from "react";
import { AppState } from "react-native";

import { deliverAction, rememberPublished } from "./os.shared";
import type { OSConfig, OSControl, OSInvocation } from "./os.types";

export { isPublishedRoute, onOSAction, useOSAction } from "./os.shared";
export type {
  OSActionHandler,
  OSConfig,
  OSControl,
  OSInvocation,
  OSQuickAction,
  OSSource,
} from "./os.types";

type ControlEvent = {
  id: string;
  slot: string;
  kind: "toggle" | "button" | "open";
  action?: string;
  value?: boolean;
  at: number;
};

type LovableControlsModule = {
  configure(slots: Record<string, OSControl>): void;
  getState(): { events: ControlEvent[] };
  removeEvents(ids: string[]): void;
};

const Controls = requireOptionalNativeModule<LovableControlsModule>("LovableControls");

/** True in a shell built with `LovableControls`; quick actions need only expo-quick-actions. */
export const isOSAvailable = Controls != null;

let queue: Promise<unknown> = Promise.resolve();

/** Publishes everything the app offers the system, replacing what it published before. */
export function publishOS(config: OSConfig): Promise<void> {
  rememberPublished(config);
  const run = async () => {
    if (Controls) {
      const slots: Record<string, OSControl> = {};
      if (config.controls?.toggle) slots.toggle1 = config.controls.toggle;
      if (config.controls?.button) slots.button1 = config.controls.button;
      if (config.controls?.open) slots.button2 = config.controls.open;
      Controls.configure(slots);
    }
    await QuickActions.setItems(
      (config.quickActions ?? []).slice(0, 4).map((q) => ({
        id: q.id,
        title: q.title,
        subtitle: q.subtitle,
        icon: `symbol:${q.symbol}`,
        params: { route: q.route, ...(q.action ? { action: q.action } : {}) },
      })),
    );
  };
  const next = queue.then(run, run);
  queue = next.catch((error) => console.warn("publishOS failed", error));
  return next;
}

type QuickParams = { params?: { route?: string; action?: string } };

let openRoute: (route: string) => void = () => {};

function deliver(invocation: OSInvocation) {
  if (invocation.kind === "action") deliverAction(invocation);
  else openRoute(invocation.route);
}

function fromQuickAction(item: QuickParams | undefined) {
  if (item?.params?.action) deliver({ kind: "action", id: item.params.action, source: "quickAction" });
  if (item?.params?.route) deliver({ kind: "open", route: item.params.route, source: "quickAction" });
}

function drainControls() {
  if (!Controls) return;
  const events = Controls.getState().events;
  for (const e of events) {
    if (e.kind === "open" && e.action) deliver({ kind: "open", route: e.action, source: "control" });
    else if (e.action)
      deliver({ kind: "action", id: e.action, source: "control", value: e.kind === "toggle" ? e.value : undefined });
  }
  if (events.length) Controls.removeEvents(events.map((e) => e.id));
}

/** For `OSBridge` only: everything the system delivered, including what arrived while JS wasn't running. */
export function useSystemInvocations(open: (route: string) => void) {
  openRoute = open;

  useEffect(() => {
    drainControls();
    fromQuickAction(QuickActions.initial as QuickParams | undefined);
    const quick = QuickActions.addListener((item) => fromQuickAction(item as QuickParams));
    const app = AppState.addEventListener("change", (state) => state === "active" && drainControls());
    return () => {
      quick.remove();
      app.remove();
    };
  }, []);
}
