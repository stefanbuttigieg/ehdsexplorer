import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { emptyLibrary, type Library, parseLibrary } from "./reading";

const STORAGE_KEY = "ehds-explorer.library.v1";

type LibraryContext = {
  library: Library;
  /** Applies a change from `lib/reading` and keeps it on the phone. */
  update: (change: (library: Library) => Library) => void;
};

const Context = createContext<LibraryContext>({ library: emptyLibrary, update: () => {} });

/** What this phone has read and saved. Screens draw at once with an empty library and fill in when storage answers. */
export function LibraryProvider({ children }: { children: ReactNode }) {
  const [library, setLibrary] = useState(emptyLibrary);
  const loaded = useRef(false);
  // Changes made before storage has answered are applied again on top of what it held.
  const early = useRef<((library: Library) => Library)[]>([]);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .catch(() => null)
      .then((stored) => {
        if (cancelled) return;
        loaded.current = true;
        const restored = early.current.reduce((value, change) => change(value), parseLibrary(stored));
        early.current = [];
        setLibrary(restored);
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(restored)).catch(() => {});
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback((change: (library: Library) => Library) => {
    if (!loaded.current) early.current.push(change);
    setLibrary((current) => {
      const next = change(current);
      if (next !== current && loaded.current) {
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ library, update }), [library, update]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useLibrary(): LibraryContext {
  return useContext(Context);
}
