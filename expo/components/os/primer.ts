import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import type { SFSymbol } from "sf-symbols-typescript";

import { askNotificationPermission, useNotificationPermission } from "@/lib/os/notifications";

export interface NotificationPrimerProps {
  /** True once the first useful moment has happened: a dose logged, a timer started, a trip saved. */
  when: boolean;
  symbol: SFSymbol;
  title: string;
  /** What the notifications will do for the person, in a sentence or two. No incentives, no "Allow". */
  body: string;
  /** The answer after the system prompt; false when the sheet was swiped away. */
  onAnswer?: (allowed: boolean) => void;
}

const SEEN = "lov.notifications.primer";

/** Open once per install, at `when`, while the system prompt has not been answered. */
export function usePrimer({ when, onAnswer }: Pick<NotificationPrimerProps, "when" | "onAnswer">) {
  const { state } = useNotificationPermission();
  const [open, setOpen] = useState(false);
  const continued = useRef(false);
  const answered = useRef(false);
  // The system prompt comes after the sheet is gone, so it never sits on top of it.
  const finish = async () => {
    if (answered.current) return;
    answered.current = true;
    // Not `onAnswer?.(await ask())`: an absent onAnswer would skip the ask itself.
    const allowed = continued.current ? await askNotificationPermission().catch(() => false) : false;
    onAnswer?.(allowed);
  };
  useEffect(() => {
    if (!when || state !== "undetermined") return;
    let live = true;
    AsyncStorage.getItem(SEEN).then((seen) => {
      if (!live || seen) return;
      AsyncStorage.setItem(SEEN, "1");
      setOpen(true);
    });
    return () => {
      live = false;
    };
  }, [when, state]);
  return {
    open,
    setOpen,
    onContinue: () => {
      continued.current = true;
      setOpen(false);
      // A programmatic dismiss does not always report onDismiss; ask once the slide-down is over.
      setTimeout(finish, 600);
    },
    onDismissed: finish,
  };
}
