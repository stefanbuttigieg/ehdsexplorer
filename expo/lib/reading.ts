export type TextSize = "small" | "medium" | "large";

export type Library = {
  /** Article numbers read to the end. */
  read: number[];
  /** Saved article numbers, newest first. */
  saved: number[];
  /** The article last opened. */
  last: number | null;
  textSize: TextSize;
};

export const emptyLibrary: Library = { read: [], saved: [], last: null, textSize: "medium" };

export const bodySize: Record<TextSize, number> = { small: 15, medium: 17, large: 20 };

export function markRead(library: Library, n: number): Library {
  return library.read.includes(n) ? library : { ...library, read: [...library.read, n] };
}

export function markUnread(library: Library, n: number): Library {
  return { ...library, read: library.read.filter((x) => x !== n) };
}

export function isSaved(library: Library, n: number): boolean {
  return library.saved.includes(n);
}

export function toggleSaved(library: Library, n: number): Library {
  return isSaved(library, n)
    ? { ...library, saved: library.saved.filter((x) => x !== n) }
    : { ...library, saved: [n, ...library.saved] };
}

export function openArticle(library: Library, n: number): Library {
  return library.last === n ? library : { ...library, last: n };
}

export function setTextSize(library: Library, textSize: TextSize): Library {
  return { ...library, textSize };
}

/** How many of these articles have been read. */
export function progress(library: Library, numbers: readonly number[]): { done: number; total: number } {
  const read = new Set(library.read);
  return { done: numbers.filter((n) => read.has(n)).length, total: numbers.length };
}

function numbers(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((x): x is number => Number.isInteger(x) && x > 0))];
}

/** What was stored on the phone, or a fresh library when nothing usable is there. */
export function parseLibrary(stored: string | null): Library {
  if (!stored) return emptyLibrary;
  try {
    const value = JSON.parse(stored) as Partial<Record<keyof Library, unknown>>;
    const size = value.textSize;
    return {
      read: numbers(value.read),
      saved: numbers(value.saved),
      last: typeof value.last === "number" && Number.isInteger(value.last) ? value.last : null,
      textSize: size === "small" || size === "large" ? size : "medium",
    };
  } catch {
    return emptyLibrary;
  }
}
