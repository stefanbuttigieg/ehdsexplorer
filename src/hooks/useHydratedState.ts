import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

/** Uses the same initial value on the server and first client render. */
export function useHydratedState<T>(initial: T, read: () => T): [T, Dispatch<SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    try { setValue(read()); } catch { /* blocked storage: keep the default */ }
    setHydrated(true);
  }, []);
  return [value, setValue, hydrated];
}
