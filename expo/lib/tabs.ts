import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export type AppTab = {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
  /** The screen draws under the status bar itself, so the tab bar leaves its insets alone. */
  fullBleed?: boolean;
};

// The one list both tab layouts map over.
export const appTabs: AppTab[] = [
  { name: "index", title: "Read", sf: { default: "book", selected: "book.fill" }, md: "menu_book", web: "menu_book", fullBleed: true },
  { name: "dates", title: "Dates", sf: { default: "calendar", selected: "calendar" }, md: "calendar_today", web: "calendar_today" },
  { name: "saved", title: "Saved", sf: { default: "bookmark", selected: "bookmark.fill" }, md: "bookmark", web: "bookmark" },
  { name: "search", title: "Search", sf: { default: "magnifyingglass", selected: "magnifyingglass" }, md: "search", web: "search" },
];
