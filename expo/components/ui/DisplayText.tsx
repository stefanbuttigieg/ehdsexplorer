import { useCallback, useEffect, useState } from "react";
import { PixelRatio, Platform, StyleSheet, Text, type TextProps, type TextStyle, View } from "react-native";

export type DisplayWeight = "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900";

/** The share of the width a fitted line is sized to: Android can set a line a little wider than the ratio says. */
const FIT_SLACK = Platform.OS === "android" ? 0.98 : 1;
/** How far the phone may shrink a fitted line that still does not fit. */
const MIN_FIT_SCALE = 0.1;

/** The natural width of one line, by everything that sets it. */
const widths = new Map<string, number>();

interface DisplayTextProps extends Omit<TextProps, "children"> {
  children: string | number;
  size: number;
  weight?: DisplayWeight;
  family?: string;
  letterSpacing?: number;
  align?: "left" | "right" | "center";
  /** One line, shrunk to the width it has. */
  fit?: boolean;
  /** Trims no gap here. The Skia version drops the gap above cap height and below the baseline. */
  trim?: boolean;
}

/**
 * Large type on its box, sized through props so `fit` can shrink one line to the width it has.
 *
 * `DisplayText.native.tsx` from Lovable's `expo-skia` skill puts the ink on the edges and gives `trim` its effect.
 * It sets its margins and, when centered, its `transform`: offset it with a wrapping `View`, not `style` or `className`.
 */
export function DisplayText({
  children,
  size,
  weight = "700",
  family,
  letterSpacing = 0,
  align = "left",
  fit = false,
  trim = false,
  style,
  ...rest
}: DisplayTextProps) {
  const text = String(children);
  const lineHeight = (StyleSheet.flatten(style) as TextStyle | undefined)?.lineHeight;
  const fitted = fit && text.length > 0;

  const [avail, setAvail] = useState<number | null>(null);
  const [, bump] = useState(0);
  const key = [text, size, weight, family ?? "", letterSpacing, PixelRatio.getFontScale()].join("|");
  const natural = widths.get(key);
  const onNatural = useCallback((measured: string, width: number) => {
    widths.set(measured, width);
    bump((n) => n + 1);
  }, []);

  const pending = fitted && (avail === null || natural === undefined);
  // Android throws on fontSize 0, which a zero-width first layout would give. Android can set the line a little
  // wider at the fitted size than this ratio says, so there the line is fitted to FIT_SLACK of the width it has.
  const s =
    fitted && avail !== null && natural !== undefined
      ? Math.max(1, Math.min(size, Math.floor(((size * avail * FIT_SLACK) / Math.max(1, natural)) * 2) / 2))
      : size;
  const k = s / size;

  // Never hide text for long: if a measurement never lands, show it as laid out.
  const [gaveUp, setGaveUp] = useState(false);
  useEffect(() => {
    if (!pending) return;
    const t = setTimeout(() => setGaveUp(true), 600);
    return () => clearTimeout(t);
  }, [pending]);

  // The Skia version sets these margins and this transform from the ink. They are set here at no ink, so a caller's
  // style lays out the same in Quick view as on a phone.
  const optical: TextStyle = fit
    ? { marginLeft: 0, marginRight: 0, textAlign: align }
    : align === "left"
      ? { marginLeft: 0 }
      : align === "right"
        ? { marginRight: 0, textAlign: "right" }
        : { transform: [{ translateX: 0 }], textAlign: "center" };

  const label = (
    <Text
      {...rest}
      numberOfLines={fit ? 1 : rest.numberOfLines}
      // A fitted line is never cut to "…": the phone shrinks it further if it still does not fit (a late or
      // missing measurement, a wider face), and what is left over is clipped, not replaced.
      ellipsizeMode={fit ? "clip" : rest.ellipsizeMode}
      adjustsFontSizeToFit={fit ? true : rest.adjustsFontSizeToFit}
      minimumFontScale={fit ? MIN_FIT_SCALE : rest.minimumFontScale}
      style={[
        { fontWeight: weight, ...(family ? { fontFamily: family } : null) },
        style,
        {
          fontSize: s,
          letterSpacing: letterSpacing * k,
          lineHeight: lineHeight === undefined ? undefined : lineHeight * k,
        },
        optical,
        trim ? { marginTop: 0, marginBottom: 0 } : null,
        pending && !gaveUp ? { opacity: 0 } : null,
      ]}
    >
      {text}
    </Text>
  );
  if (!fit) return label;
  return (
    <>
      <View style={styles.fit} onLayout={(e) => setAvail(e.nativeEvent.layout.width)}>
        {label}
      </View>
      {fitted && natural === undefined ? (
        <View
          key={key}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.probe}
        >
          <View style={styles.probeInner} onLayout={(e) => onNatural(key, e.nativeEvent.layout.width)}>
            <Text
              accessible={false}
              numberOfLines={1}
              style={{ fontSize: size, fontWeight: weight, letterSpacing, ...(family ? { fontFamily: family } : null) }}
            >
              {text}
            </Text>
          </View>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  // A wide fixed frame, so the probe measures the line's natural width instead of the parent's.
  probe: { position: "absolute", left: -10000, top: 0, width: 4000 },
  probeInner: { alignSelf: "flex-start" },
  fit: { alignSelf: "stretch" },
});
