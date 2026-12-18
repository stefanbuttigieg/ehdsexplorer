import type { router } from "expo-router";
import type { SFSymbol } from "sf-symbols-typescript";

/** The app's main create action, shown with the tab bar instead of as a hand-placed floating button. */
export interface TabAction {
  /** Accessible name, such as "New entry". */
  title: string;
  /** iPhone icon (SF Symbol). */
  sf: SFSymbol;
  /** Android and Quick view icon (Material Symbol name). */
  md: string;
  web: string;
  /** Screen the action opens. */
  href: Parameters<typeof router.push>[0];
}

/** Route name of the iPhone action slot: `app/(tabs)/action.tsx` renders {@link TabActionPlaceholder}. */
export const TAB_ACTION_ROUTE = "action";

/** Body of `app/(tabs)/action.tsx`. The slot opens `href` instead of switching tabs, so this never shows. */
export function TabActionPlaceholder() {
  return null;
}
