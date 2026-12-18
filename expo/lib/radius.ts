// Corner radii every control, card and hero picks from; tailwind.config.ts maps them to rounded-control / -card / -hero.
export const radius = { control: 12, card: 22, hero: 28 } as const;

// A corner inside another, inset by `inset`, stays concentric with it.
export function innerRadius(outer: number, inset: number): number {
  return Math.max(0, outer - inset);
}
