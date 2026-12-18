import { Text } from "react-native";

import { useThemeColors } from "@/lib/theme";

import type { CountdownProps, LiveTimeProps } from "./types";
import { useAtTime, useNow } from "./useNow";

function clock(ms: number): string {
  const s = Math.floor(Math.abs(ms) / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

function relative(ms: number): string {
  const s = Math.round(Math.abs(ms) / 1000);
  const parts = s >= 3600 ? [`${Math.floor(s / 3600)} hr`, `${Math.floor((s % 3600) / 60)} min`] : s >= 60 ? [`${Math.floor(s / 60)} min`, `${s % 60} sec`] : [`${s} sec`];
  return parts.join(", ");
}

type Style = Pick<CountdownProps, "size" | "weight" | "design" | "color" | "prefix" | "suffix">;

function Shown({ text, size = 17, weight = "regular", design, color, prefix = "", suffix = "" }: Style & { text: string }) {
  const c = useThemeColors();
  const fontWeight = weight === "regular" ? "400" : weight === "medium" ? "500" : weight === "semibold" ? "600" : weight === "bold" ? "700" : "800";
  return (
    <Text
      style={{
        fontSize: size,
        fontWeight,
        fontFamily: design === "rounded" ? "ui-rounded" : undefined,
        color: color ?? c.foreground,
        fontVariant: ["tabular-nums"],
      }}
    >
      {prefix}
      {text}
      {suffix}
    </Text>
  );
}

export function Countdown({ to, from: _from, pausedAt, onEnd, ...style }: CountdownProps) {
  const now = useNow("second");
  // A paused countdown has no end to reach.
  useAtTime(pausedAt ? undefined : to, onEnd);
  const at = pausedAt?.getTime() ?? now.getTime();
  return <Shown {...style} text={clock(Math.max(0, to.getTime() - at))} />;
}

export function LiveTime({ date, format = "relative", ...style }: LiveTimeProps) {
  const now = useNow("second");
  const ms = date.getTime() - now.getTime();
  const text = format === "timer" ? clock(ms) : format === "offset" ? `${ms >= 0 ? "+" : "−"}${relative(ms)}` : ms >= 0 ? `in ${relative(ms)}` : `${relative(ms)} ago`;
  return <Shown {...style} text={text} />;
}
