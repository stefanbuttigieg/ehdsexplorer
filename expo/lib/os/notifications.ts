/**
 * OS notifications for this app, declared once and kept in sync with app state.
 *
 *   export const reminders = defineNotifications({
 *     dose: {
 *       label: "Dose reminders",
 *       interruption: "timeSensitive",
 *       hiddenPreview: "Medication reminder",
 *       actions: [{ id: "taken", title: "Taken" }, { id: "snooze", title: "Snooze 10 min", snoozeMinutes: 10 }],
 *     },
 *   });
 *   reminders.useSchedule(doses.map((d) => ({ id: d.id, kind: "dose", title: …, at: { daily: d.time } })));
 *   reminders.useAction("dose", ({ id, action }) => { if (action === "taken") markTaken(id); });
 *
 * The schedule is the whole truth: an id that leaves the list is cancelled, a changed entry is replaced.
 * Wraps expo-notifications; does nothing on web.
 */
import * as Notifications from "expo-notifications";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AppState, Linking, Platform } from "react-native";

const native = Platform.OS === "ios" || Platform.OS === "android";
const MANAGED = "lov:";
const SNOOZED = "lov~snooze:";

export type Interruption = "passive" | "active" | "timeSensitive";

export interface NotificationAction {
  id: string;
  /** Short and specific: "Taken", "Snooze 10 min". Never an action that only opens the app. */
  title: string;
  /** Delivers the same notification again this many minutes later; handled without opening the app. */
  snoozeMinutes?: number;
  /** Brings the app forward. Leave off when the handler can finish the job unseen. */
  opensApp?: boolean;
  destructive?: boolean;
}

export interface NotificationKind {
  /** The person's name for this kind, such as "Dose reminders" (Android shows it in settings). */
  label: string;
  /** Up to four. Any action but a snooze also clears the notification's snoozes. */
  actions?: NotificationAction[];
  /** "timeSensitive" breaks through Focus and summaries: only for what is happening now or within the hour. */
  interruption?: Interruption;
  /** Notifications that share a thread stack together. Defaults to the kind. */
  thread?: string;
  /** Shown instead of the text when previews are hidden, as on a locked phone. Use for anything private. */
  hiddenPreview?: string;
  /** While the app is open: "banner" as usual, "silent" when the screen already shows the same thing. */
  whileOpen?: "banner" | "silent";
  sound?: boolean;
}

/** An exact moment, or a time of day every day (skipping days before `from`, such as today once it is done). */
export type When = Date | { daily: { hour: number; minute: number }; from?: Date };

export interface Planned<K extends string> {
  /** Stable across renders: the same id updates in place, a missing id is cancelled. */
  id: string;
  kind: K;
  /** Lead with the fact: "8:14 bus in 6 min, leave now". No app name; the system shows it. */
  title: string;
  subtitle?: string;
  body?: string;
  at: When;
  data?: Record<string, string | number | boolean>;
}

export interface NotificationEvent {
  /** The planned id, or a remote payload's `body.id`. */
  id: string;
  /** The action's id, or "open" when the notification itself was tapped. */
  action: string;
  data: Record<string, unknown>;
  remote: boolean;
  /** Whether the app was in the background when it handled this. */
  background: boolean;
}

// MARK: - Permission

export type PermissionState = "unknown" | "undetermined" | "granted" | "provisional" | "denied";

let permission: PermissionState = native ? "unknown" : "denied";
const permissionListeners = new Set<() => void>();

function setPermission(next: PermissionState) {
  if (next === permission) return;
  permission = next;
  permissionListeners.forEach((l) => l());
}

async function readPermission(): Promise<PermissionState> {
  if (!native) return "denied";
  const p = await Notifications.getPermissionsAsync();
  const state: PermissionState =
    p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
      ? "provisional"
      : p.granted
        ? "granted"
        : p.canAskAgain
          ? "undetermined"
          : "denied";
  setPermission(state);
  return state;
}

/** Shows the system prompt. Call it from a moment that explains itself, or after the priming sheet. */
export async function askNotificationPermission(): Promise<boolean> {
  if (!native) return false;
  // No badge: badges are for unread counts, which most apps don't have.
  await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
  const state = await readPermission();
  return state === "granted" || state === "provisional";
}

export function useNotificationPermission() {
  const state = useSyncExternalStore(
    (l) => {
      permissionListeners.add(l);
      return () => permissionListeners.delete(l);
    },
    () => permission,
  );
  useEffect(() => {
    readPermission();
    // The person may change it in Settings while the app is in the background.
    const sub = AppState.addEventListener("change", (s) => s === "active" && readPermission());
    return () => sub.remove();
  }, []);
  return {
    state,
    allowed: state === "granted" || state === "provisional",
    ask: askNotificationPermission,
    /** Once denied, only Settings can turn notifications back on. */
    openSettings: () => Linking.openSettings(),
  };
}

// MARK: - Kinds

function identifier(scope: string, id: string) {
  return `${MANAGED}${scope}:${id}`;
}

function nextOccurrence(hour: number, minute: number, after: Date): Date {
  const d = new Date(after);
  d.setHours(hour, minute, 0, 0);
  if (d.getTime() <= after.getTime()) d.setDate(d.getDate() + 1);
  return d;
}

// A daily reminder that skips today is seven one-off dates, re-planned whenever the schedule syncs.
const SKIP_DAYS = 7;

type Request = { identifier: string; hash: string; trigger: Notifications.NotificationTriggerInput; next: number | { hour: number; minute: number } };

/**
 * Call once per app, with every kind it sends: the system keeps a single while-open handler, so a second set would
 * replace the first's.
 */
export function defineNotifications<K extends string>(kinds: Record<K, NotificationKind>) {
  const handlers = new Map<string, Set<(e: NotificationEvent) => void>>();
  const waiting: { kind: string; event: NotificationEvent }[] = [];
  const handled = new Set<string>();
  const queues = new Map<string, Promise<void>>();
  const changed = new Set<() => void>();

  const kindOf = (content: { categoryIdentifier?: string | null; data?: Record<string, unknown> | null }) => {
    const lov = content.data?.lov as { kind?: string } | undefined;
    return lov?.kind ?? content.categoryIdentifier ?? "";
  };

  function contentFor(scope: string, p: Planned<K>, r: Request): Notifications.NotificationContentInput {
    const k = kinds[p.kind];
    return {
      title: p.title,
      subtitle: p.subtitle,
      body: p.body,
      data: { ...p.data, lov: { kind: p.kind, id: p.id, scope, hash: r.hash, next: r.next } },
      categoryIdentifier: k.actions?.length || k.hiddenPreview ? p.kind : undefined,
      threadIdentifier: k.thread ?? p.kind,
      interruptionLevel: k.interruption ?? "active",
      sound: k.sound === false ? false : "default",
    };
  }

  function requestsFor(scope: string, p: Planned<K>, now: Date): Request[] {
    const base = identifier(scope, p.id);
    const channelId = Platform.OS === "android" ? p.kind : undefined;
    const at = p.at;
    const hash = JSON.stringify([p.kind, p.title, p.subtitle, p.body, p.data, at instanceof Date ? at.getTime() : at]);
    if (at instanceof Date) {
      // A moment already past is not delivered late.
      if (at.getTime() <= now.getTime() + 1000) return [];
      return [{ identifier: base, hash, next: at.getTime(), trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId } }];
    }
    const { hour, minute } = at.daily;
    if (!at.from || nextOccurrence(hour, minute, now) >= at.from) {
      return [{ identifier: base, hash, next: { hour, minute }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId } }];
    }
    const days: Request[] = [];
    let d = nextOccurrence(hour, minute, at.from);
    for (let i = 0; i < SKIP_DAYS; i++, d = nextOccurrence(hour, minute, d)) {
      days.push({ identifier: `${base}#${i}`, hash, next: d.getTime(), trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: d, channelId } });
    }
    return days;
  }

  /** Makes the system's pending notifications under `scope` match `list` exactly. */
  async function sync(scope: string, list: Planned<K>[]) {
    const now = new Date();
    const wanted = new Map<string, { p: Planned<K>; r: Request }>();
    for (const p of list) for (const r of requestsFor(scope, p, now)) wanted.set(r.identifier, { p, r });
    const planned = new Set(list.map((p) => identifier(scope, p.id)));
    const pending = await Notifications.getAllScheduledNotificationsAsync();
    const kept = new Set<string>();
    for (const req of pending) {
      const id = req.identifier;
      if (id.startsWith(`${SNOOZED}${scope}:`)) {
        // A snooze lives as long as the thing it snoozes.
        if (!planned.has(MANAGED + id.slice(SNOOZED.length))) await Notifications.cancelScheduledNotificationAsync(id);
        continue;
      }
      if (!id.startsWith(`${MANAGED}${scope}:`)) continue;
      const want = wanted.get(id);
      const hash = (req.content.data?.lov as { hash?: string } | undefined)?.hash;
      if (want && hash === want.r.hash) kept.add(id);
      else await Notifications.cancelScheduledNotificationAsync(id);
    }
    for (const [id, { p, r }] of wanted) {
      if (kept.has(id)) continue;
      await Notifications.scheduleNotificationAsync({ identifier: id, content: contentFor(scope, p, r), trigger: r.trigger });
    }
  }

  function enqueue(scope: string, job: () => Promise<void>) {
    const prev = queues.get(scope) ?? Promise.resolve();
    const next = prev
      .then(job)
      .catch((e) => console.warn("notifications:", e))
      .then(() => changed.forEach((l) => l()));
    queues.set(scope, next);
    return next;
  }

  /** The thing behind `id` is finished: drop its snoozes and take its delivered notifications out of the list. */
  async function done(id: string, scope = "app") {
    if (!native) return;
    await Notifications.cancelScheduledNotificationAsync(`${SNOOZED}${scope}:${id}`);
    const shown = await Notifications.getPresentedNotificationsAsync();
    for (const n of shown) {
      const c = n.request.content;
      const lov = c.data?.lov as { id?: string } | undefined;
      if ((lov?.id ?? c.data?.id) === id) await Notifications.dismissNotificationAsync(n.request.identifier);
    }
  }

  function emit(kind: string, event: NotificationEvent) {
    const set = handlers.get(kind);
    if (set?.size) set.forEach((h) => h(event));
    else waiting.push({ kind, event });
  }

  async function onResponse(r: Notifications.NotificationResponse) {
    const n = r.notification;
    const key = `${n.request.identifier}|${n.date}|${r.actionIdentifier}`;
    if (handled.has(key) || r.actionIdentifier === "com.apple.UNNotificationDismissActionIdentifier") return;
    handled.add(key);
    const c = n.request.content;
    const kind = kindOf(c);
    // Not one of this set's kinds: leave it, and its snooze, to whoever sent it.
    if (!(kind in kinds)) return;
    const data = (c.data ?? {}) as Record<string, unknown>;
    const lov = data.lov as { id?: string; scope?: string } | undefined;
    const id = String(lov?.id ?? data.id ?? n.request.identifier);
    const scope = lov?.scope ?? "app";
    const open = r.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER;
    const k = kinds[kind as K] as NotificationKind | undefined;
    const action = k?.actions?.find((a) => a.id === r.actionIdentifier);
    if (action?.snoozeMinutes) {
      await Notifications.scheduleNotificationAsync({
        identifier: `${SNOOZED}${scope}:${id}`,
        content: {
          title: c.title,
          subtitle: c.subtitle,
          body: c.body,
          data: { ...data, lov: { ...lov, kind, id, scope, next: Date.now() + action.snoozeMinutes * 60_000, snoozed: true } },
          categoryIdentifier: c.categoryIdentifier ?? undefined,
          threadIdentifier: c.threadIdentifier ?? undefined,
          interruptionLevel: "interruptionLevel" in c ? c.interruptionLevel : undefined,
          sound: k?.sound === false ? false : "default",
        },
        // The kind's own channel, so a snooze keeps the importance and the mute the person set for it.
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: action.snoozeMinutes * 60,
          channelId: Platform.OS === "android" ? kind : undefined,
        },
      });
    } else if (!open) {
      await done(id, scope);
    }
    changed.forEach((l) => l());
    const { lov: _lov, ...rest } = data;
    emit(kind, {
      id,
      action: open ? "open" : r.actionIdentifier,
      data: rest,
      remote: (n.request.trigger as { type?: string } | null)?.type === "push",
      background: AppState.currentState !== "active",
    });
  }

  if (native) {
    Notifications.setNotificationHandler({
      handleNotification: async (n) => {
        const silent = kinds[kindOf(n.request.content) as K]?.whileOpen === "silent";
        return { shouldShowBanner: !silent, shouldShowList: !silent, shouldPlaySound: !silent, shouldSetBadge: false };
      },
    });
    for (const [kind, k] of Object.entries(kinds) as [K, NotificationKind][]) {
      if (k.actions?.length || k.hiddenPreview) {
        Notifications.setNotificationCategoryAsync(
          kind,
          (k.actions ?? []).map((a) => ({
            identifier: a.id,
            buttonTitle: a.title,
            options: { opensAppToForeground: !!a.opensApp, isDestructive: !!a.destructive },
          })),
          { previewPlaceholder: k.hiddenPreview },
        );
      }
      if (Platform.OS === "android") {
        Notifications.setNotificationChannelAsync(kind, {
          name: k.label,
          importance:
            k.interruption === "timeSensitive"
              ? Notifications.AndroidImportance.MAX
              : k.interruption === "passive"
                ? Notifications.AndroidImportance.LOW
                : Notifications.AndroidImportance.HIGH,
        });
      }
    }
    Notifications.addNotificationResponseReceivedListener(onResponse);
    // A response that arrived before this module loaded (a cold start from a notification) is only kept here.
    const last = Notifications.getLastNotificationResponse();
    if (last) onResponse(last);
  }

  const api = {
    /** Keeps this scope's pending notifications equal to `list` while permission allows. */
    useSchedule(list: Planned<K>[], { scope = "app" }: { scope?: string } = {}) {
      const { allowed } = useNotificationPermission();
      const key = JSON.stringify(list);
      const latest = useRef(list);
      latest.current = list;
      useEffect(() => {
        if (!native || !allowed) return;
        enqueue(scope, () => sync(scope, latest.current));
      }, [key, allowed, scope]);
    },
    /** Runs `handler` for every action on, or tap of, a notification of `kind`, including ones from before mount. */
    useAction(kind: K, handler: (e: NotificationEvent) => void) {
      const latest = useRef(handler);
      latest.current = handler;
      useEffect(() => {
        const h = (e: NotificationEvent) => latest.current(e);
        const set = handlers.get(kind) ?? new Set();
        handlers.set(kind, set.add(h));
        for (let i = waiting.length - 1; i >= 0; i--) {
          if (waiting[i].kind === kind) h(waiting.splice(i, 1)[0].event);
        }
        return () => {
          set.delete(h);
        };
      }, [kind]);
    },
    done,
    /** Pending notifications under `scope`, soonest first, for a "next reminder" line. */
    async upcoming(scope = "app"): Promise<{ id: string; title: string; at: Date; snoozed: boolean }[]> {
      if (!native) return [];
      const now = new Date();
      const pending = await Notifications.getAllScheduledNotificationsAsync();
      return pending
        .filter((r) => r.identifier.startsWith(`${MANAGED}${scope}:`) || r.identifier.startsWith(`${SNOOZED}${scope}:`))
        .map((r) => {
          const lov = r.content.data?.lov as { id: string; next: Request["next"]; snoozed?: boolean };
          const at = typeof lov.next === "number" ? new Date(lov.next) : nextOccurrence(lov.next.hour, lov.next.minute, now);
          return { id: lov.id, title: r.content.title ?? "", at, snoozed: !!lov.snoozed };
        })
        .sort((a, b) => a.at.getTime() - b.at.getTime());
    },
    /** `upcoming(scope)`, refreshed after every change. */
    useUpcoming(scope = "app") {
      const [list, setList] = useState<{ id: string; title: string; at: Date; snoozed: boolean }[]>([]);
      useEffect(() => {
        const read = () => api.upcoming(scope).then(setList);
        read();
        changed.add(read);
        // Delivered one-offs leave the pending list without an event.
        const sub = AppState.addEventListener("change", (s) => s === "active" && read());
        return () => {
          changed.delete(read);
          sub.remove();
        };
      }, [scope]);
      return list;
    },
  };
  return api;
}
