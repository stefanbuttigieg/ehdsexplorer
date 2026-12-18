import {
  Box,
  CircularProgressIndicator,
  LinearProgressIndicator,
  LinearWavyProgressIndicator,
  Row,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import { align, fillMaxSize, fillMaxWidth, height, rotate, size, width } from "@expo/ui/jetpack-compose/modifiers";
import { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";

import { tempo, useReduceMotion } from "@/lib/motion";
import { useMaterial } from "@/lib/material";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

import { NativeHost } from "./NativeHost";
import type { MeterProps } from "./types";
import { useNow } from "./useNow";

const RING = { size: 64, stroke: 6 } as const;
// The open gauge is three quarters of a circle, its gap centred at the bottom.
const ARC = 0.75;
const ARC_START = 225;

/** Material's progress indicators set the value at once; this eases it the way Compose apps animate them. */
function useEased(target: number, still: boolean) {
  const [shown, setShown] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const from = current.current;
    if (still || from === target) {
      current.current = target;
      setShown(target);
      return;
    }
    const start = Date.now();
    let frame = 0;
    const step = () => {
      const t = Math.min(1, (Date.now() - start) / tempo.card);
      current.current = from + (target - from) * (1 - (1 - t) ** 3);
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, still]);
  return still ? target : shown;
}

function clock(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60));
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${mm.padStart(2, "0")}:${ss}` : `${mm}:${ss}`;
}

/** Material 3 linear and circular progress indicators; a timer bar is the wavy one, on a JavaScript clock. */
export function Meter({
  value = 0,
  min = 0,
  max = 1,
  label,
  valueText,
  kind = "bar",
  ringText,
  minLabel,
  maxLabel,
  color,
  timer,
  bare,
}: MeterProps) {
  const c = useThemeColors();
  const m = useMaterial();
  const dark = useAppColorScheme() === "dark";
  const reduce = useReduceMotion();
  const tone = color ?? c.primary;
  const track = /^#[0-9a-f]{6}$/i.test(tone) ? tone + (dark ? "47" : "2e") : m?.secondaryContainer;

  const span = timer ? Math.max(1, timer.to.getTime() - timer.from.getTime()) : 0;
  // Fine enough that a short timer drains smoothly, at most once a second for long ones.
  const now = useNow(timer ? Math.min(1000, Math.max(100, Math.round(span / 400))) : "hour");
  const left = timer ? Math.min(Math.max(timer.to.getTime() - now.getTime(), 0), span) : 0;

  const clamped = Math.min(Math.max(value, min), max);
  const share = timer ? left / span : max > min ? (clamped - min) / (max - min) : 0;
  const drawn = useEased(share, reduce || Boolean(timer));
  const shown = valueText ?? (timer ? clock(left) : `${Math.round(share * 100)}%`);
  const a11y = {
    accessible: true,
    accessibilityRole: "progressbar",
    accessibilityLabel: label,
    accessibilityValue: { min: 0, max: 100, now: Math.round(share * 100), text: shown },
  } as const;
  const quiet = { fontSize: 12, lineHeight: 16, color: c.mutedForeground, fontVariant: ["tabular-nums"] } as const;

  if (kind === "bar" || kind === "capacity") {
    return (
      <View {...a11y} style={{ gap: 8, width: "100%" }}>
        {bare ? null : (
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
            <Text style={{ flexShrink: 1, fontSize: 14, lineHeight: 20, fontWeight: "500", color: c.foreground }}>
              {label}
            </Text>
            <Text style={{ fontSize: 14, lineHeight: 20, color: c.mutedForeground, fontVariant: ["tabular-nums"] }}>
              {kind === "capacity" ? (ringText ?? shown) : shown}
            </Text>
          </View>
        )}
        <View importantForAccessibility="no-hide-descendants">
          <NativeHost matchContents={{ vertical: true }} style={{ width: "100%" }}>
            {timer && kind === "bar" ? (
              <LinearWavyProgressIndicator
                progress={drawn}
                color={tone}
                trackColor={track}
                waveSpeed={reduce ? 0 : undefined}
                modifiers={[fillMaxWidth()]}
              />
            ) : (
              <LinearProgressIndicator
                progress={drawn}
                color={tone}
                trackColor={track}
                modifiers={[fillMaxWidth(), height(kind === "capacity" ? 12 : 4)]}
              />
            )}
          </NativeHost>
        </View>
        {kind === "capacity" && (minLabel || maxLabel) ? (
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={quiet}>{minLabel}</Text>
            <Text style={quiet}>{maxLabel}</Text>
          </View>
        ) : null}
      </View>
    );
  }

  const open = kind === "ring";
  const ring = [fillMaxSize(), ...(open ? [rotate(ARC_START)] : [])];
  return (
    <View {...a11y} style={{ alignSelf: "flex-start" }}>
      <View importantForAccessibility="no-hide-descendants">
        <NativeHost matchContents>
          <Box contentAlignment="center" modifiers={[size(RING.size, RING.size)]}>
            {open ? (
              <CircularProgressIndicator
                progress={ARC}
                color={track}
                trackColor="transparent"
                strokeWidth={RING.stroke}
                gapSize={0}
                modifiers={ring}
              />
            ) : null}
            <CircularProgressIndicator
              progress={open ? ARC * drawn : drawn}
              color={tone}
              trackColor={open ? "transparent" : track}
              strokeWidth={RING.stroke}
              gapSize={open ? 0 : undefined}
              modifiers={ring}
            />
            <ComposeText color={c.foreground} maxLines={1} overflow="ellipsis" style={{ typography: "titleSmall" }}>
              {ringText ?? shown}
            </ComposeText>
            {open && (minLabel || maxLabel) ? (
              <Row horizontalArrangement="spaceBetween" modifiers={[align("bottomCenter"), width(28)]}>
                <ComposeText color={c.mutedForeground} style={{ typography: "labelSmall" }}>
                  {minLabel ?? ""}
                </ComposeText>
                <ComposeText color={c.mutedForeground} style={{ typography: "labelSmall" }}>
                  {maxLabel ?? ""}
                </ComposeText>
              </Row>
            ) : null}
          </Box>
        </NativeHost>
      </View>
    </View>
  );
}
