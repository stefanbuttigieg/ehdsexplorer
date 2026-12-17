/** Checks a required value at the boundary instead of silently using a missing item. */
export function requireDefined<T>(value: T | null | undefined): T {
  if (value === undefined || value === null) throw new Error('A required value is missing');
  return value;
}
