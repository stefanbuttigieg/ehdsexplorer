import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import type { ReactElement } from "react";

export interface SegmentedControlProps<T extends string> {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
}

export interface ProgressRingProps {
  /** Share of the goal done; past 1 a second lap draws over the first. */
  progress: number;
  /** Diameter in points. */
  size?: number;
  /** Text in the middle, such as "3/6", "72%" or the count itself. */
  label?: string;
  /** A line under the label on rings 120 pt and larger, such as "of 8 glasses". */
  caption?: string;
  /** Shown in the middle while nothing is done yet: the next step, in the person's words. */
  next?: string;
  /** The metric's one color; defaults to the theme's primary. */
  color?: string;
  stroke?: number;
  accessibilityLabel?: string;
}

export interface DateFieldProps {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
  mode?: "date" | "time";
}

export interface MenuButtonProps {
  label: string;
  /** SF Symbol name on iPhone. */
  systemImage?: string;
  actions: { label: string; onPress: () => void; destructive?: boolean }[];
}

type FontWeight = "regular" | "medium" | "semibold" | "bold" | "heavy";

interface TimeTextStyle {
  /** Points; the text keeps fixed-width digits. */
  size?: number;
  weight?: FontWeight;
  design?: "default" | "rounded";
  color?: string;
  prefix?: string;
  suffix?: string;
}

export interface CountdownProps extends TimeTextStyle {
  to: Date;
  /** Start of the span; only matters for a paused countdown. Defaults to when it mounts. */
  from?: Date;
  /** Holds the value shown at this moment. */
  pausedAt?: Date;
  /** Runs once at zero, also when the app returns to the foreground after the end. */
  onEnd?: () => void;
}

export interface LiveTimeProps extends TimeTextStyle {
  date: Date;
  /** relative: "in 3 min, 12 sec"; timer: "3:12" until the date and counting up after it; offset: "+3 minutes". */
  format?: "relative" | "timer" | "offset";
}

export interface MeterProps {
  /** Omit only with `timer`. */
  value?: number;
  min?: number;
  max?: number;
  /** Names the quantity; VoiceOver reads it with `valueText`. */
  label: string;
  /** The value in the person's words, such as "18.4 of 32 km". Defaults to a percentage. */
  valueText?: string;
  /** bar: linear ProgressView; capacity: thick linear gauge; ring: open circular gauge; ringCapacity: closed ring. */
  kind?: "bar" | "capacity" | "ring" | "ringCapacity";
  /** Short value in the middle of a ring, such as "3". */
  ringText?: string;
  minLabel?: string;
  maxLabel?: string;
  /** The metric's one color; defaults to the theme's primary. */
  color?: string;
  /** A bar that drains from `from` to `to` on its own, with no JavaScript tick. Replaces `value`. */
  timer?: { from: Date; to: Date };
  /** Hide the label row above a bar, when the screen already names it. */
  bare?: boolean;
}

export interface StepperProps {
  label: string;
  /** A quiet second line under the label. */
  detail?: string;
  /** Whole numbers only: the native control is an integer stepper. */
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  /** The value as shown and as VoiceOver reads it, such as "2 shots". */
  format?: (value: number) => string;
}

export interface ToggleProps {
  label: string;
  /** A quiet second line under the label. */
  detail?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  /** The track color when on; defaults to the theme's primary. */
  tint?: string;
}

export interface SwipeAction<T> {
  label: string;
  /** SF Symbol name. */
  systemImage?: string;
  /** Background of the revealed button. */
  tint?: string;
  destructive?: boolean;
  onPress: (item: T) => void;
}

export interface SwipeListProps<T> {
  data: readonly T[];
  keyExtractor: (item: T) => string;
  /** Row content in React Native; it gets the row's width and sets its own height. */
  renderRow: (item: T) => ReactElement;
  /** What VoiceOver reads for the row; defaults to the row's text. */
  rowLabel?: (item: T) => string;
  /** Adds a trailing destructive action that a full swipe runs, and the edit-mode delete. */
  onDelete?: (item: T) => void;
  deleteLabel?: string;
  /** More trailing actions, after Delete. */
  trailing?: SwipeAction<T>[];
  /** Leading actions; a full swipe runs the first. */
  leading?: SwipeAction<T>[];
  /** Reorder handles in edit mode. `to` counts positions before the item is removed. */
  onMove?: (from: number, to: number) => void;
  editing?: boolean;
  title?: string;
  footer?: string;
  /**
   * The screen's bar and large title, drawn by the list so the title collapses into the bar as it scrolls (SwiftUI on
   * iOS, Material on Android). Hide the router header (`headerShown: false`) on that screen.
   */
  screenTitle?: string;
  /** A text button at the trailing end of that bar, such as Edit. */
  screenAction?: { label: string; onPress: () => void };
}

export interface EmptyStateProps {
  title: string;
  /** SF Symbol name. */
  systemImage?: string;
  description?: string;
  action?: { label: string; onPress: () => void };
}

export interface HeaderMenuItem {
  label: string;
  /** SF Symbol; Android draws its Material twin from `lib/symbols`, or no icon when there is none. */
  icon?: SFSymbol;
  destructive?: boolean;
  onPress: () => void;
}

interface HeaderButton {
  /** SF Symbol. Android and web draw its Material twin from `lib/symbols`, or `label` as text when there is none. */
  icon: SFSymbol;
  label: string;
  /** Material Symbol for Android and web when `lib/symbols` has no twin for `icon`. */
  android?: AndroidSymbol;
}

/**
 * A header button that runs `onPress`, or opens `menu`: the native toolbar menu on iOS, a Material menu on Android.
 * A menu with `icon: "ellipsis.circle"` is the screen's overflow menu, Android's `more_vert`.
 */
export type HeaderAction = HeaderButton &
  ({ onPress: () => void; menu?: undefined } | { menu: HeaderMenuItem[]; onPress?: undefined });

export interface HeaderActionsProps {
  actions: HeaderAction[];
  /** Icon color; defaults to the theme's foreground. */
  tint?: string;
}
