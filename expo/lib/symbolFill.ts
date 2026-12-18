import type { SymbolViewProps } from "expo-symbols";

export type MaterialWeight = Extract<NonNullable<SymbolViewProps["weight"]>, { android: unknown }>["android"];

// iOS draws SF Symbols natively, so it loads neither Material font.
export const regularWeight: MaterialWeight | undefined = undefined;
export const filledWeight: MaterialWeight | undefined = undefined;
