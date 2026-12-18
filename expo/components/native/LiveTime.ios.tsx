import { Text } from "@expo/ui/swift-ui";
import { font, foregroundStyle, monospacedDigit } from "@expo/ui/swift-ui/modifiers";
import { type ReactElement, useState } from "react";

import { useThemeColors } from "@/lib/theme";

import { NativeHost } from "./NativeHost";
import type { CountdownProps, LiveTimeProps } from "./types";
import { useAtTime } from "./useNow";

type Style = Pick<CountdownProps, "size" | "weight" | "design" | "color" | "prefix" | "suffix">;

function TimeText({ time, size = 17, weight = "regular", design = "default", color, prefix, suffix }: Style & { time: ReactElement }) {
  const c = useThemeColors();
  return (
    <NativeHost matchContents>
      <Text modifiers={[font({ size, weight, design }), foregroundStyle(color ?? c.foreground), monospacedDigit()]}>
        {prefix}
        {time}
        {suffix}
      </Text>
    </NativeHost>
  );
}

/** "Leave in 3:12": SwiftUI ticks it each second and stops at 0:00; React renders it once. */
export function Countdown({ to, from, pausedAt, onEnd, ...style }: CountdownProps) {
  const [mounted] = useState(() => new Date());
  // A paused countdown has no end to reach.
  useAtTime(pausedAt ? undefined : to, onEnd);
  const lower = new Date(Math.min((from ?? mounted).getTime(), to.getTime()));
  return <TimeText {...style} time={<Text timerInterval={{ lower, upper: to }} countsDown pauseTime={pausedAt} />} />;
}

/** A date shown relative to now ("in 3 min, 12 sec", "3:12", "+3 minutes"), kept current by SwiftUI. */
export function LiveTime({ date, format = "relative", ...style }: LiveTimeProps) {
  return <TimeText {...style} time={<Text date={date} dateStyle={format} />} />;
}
