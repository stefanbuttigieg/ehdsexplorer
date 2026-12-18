import { Text, View } from "react-native";

import { useAppColorScheme, useThemeColors } from "@/lib/theme";

import type { MeterProps } from "./types";
import { useNow } from "./useNow";

function clock(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60));
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${mm.padStart(2, "0")}:${ss}` : `${mm}:${ss}`;
}

export function Meter({ value = 0, min = 0, max = 1, label, valueText, kind = "bar", ringText, color, timer, bare }: MeterProps) {
  const c = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const tone = color ?? c.primary;
  const span = timer ? Math.max(1, timer.to.getTime() - timer.from.getTime()) : 0;
  const now = useNow(timer ? Math.min(1000, Math.max(100, Math.round(span / 400))) : "hour");
  const left = timer ? Math.min(Math.max(timer.to.getTime() - now.getTime(), 0), span) : 0;
  const share = timer ? left / span : max > min ? (Math.min(Math.max(value, min), max) - min) / (max - min) : 0;
  const shown = valueText ?? (timer ? clock(left) : `${Math.round(share * 100)}%`);
  const thick = kind === "capacity" ? 12 : 4;
  // Alpha can only be appended to a six-digit hex.
  const track = /^#[0-9a-f]{6}$/i.test(tone) ? tone + (dark ? "47" : "2e") : c.muted;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100), text: shown }}
      style={{ gap: 8, width: kind === "bar" || kind === "capacity" ? "100%" : undefined }}
    >
      {bare ? null : (
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 15, fontWeight: "600", color: c.foreground }}>{label}</Text>
          <Text style={{ fontSize: 15, color: c.mutedForeground, fontVariant: ["tabular-nums"] }}>{ringText ?? shown}</Text>
        </View>
      )}
      <View style={{ height: thick, borderRadius: thick / 2, backgroundColor: track, overflow: "hidden" }}>
        <View style={{ height: thick, width: `${share * 100}%`, borderRadius: thick / 2, backgroundColor: tone }} />
      </View>
    </View>
  );
}
