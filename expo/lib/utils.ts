import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The radius tokens from tailwind.config.ts, so a caller's rounded-* class replaces a part's own.
const twMerge = extendTailwindMerge({ extend: { theme: { borderRadius: ["control", "card", "hero"] } } });

// NativeWind applies conflicting utilities in stylesheet order, not className order.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
