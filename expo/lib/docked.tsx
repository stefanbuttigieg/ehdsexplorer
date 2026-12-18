import { useHeaderHeight } from "expo-router/react-navigation";
import { createContext, forwardRef, type ReactNode, useContext, useEffect, useState } from "react";
import { Animated, type LayoutChangeEvent, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const DockContext = createContext({ dockAt: 0, rest: 0 });
// iOS 26 bar height once a large title has collapsed; useHeaderHeight keeps reporting the expanded height.
const INLINE_BAR = 54;
// RN starts the sticky scroll value at 0 until the first scroll event, but under the bar the list rests at -header height.
const seeded = new WeakSet<Animated.Value>();

/** Gives a scroll view's sticky headers the bar's bottom edge to dock at (on iOS 26 the scroll view runs under the bar). */
export function DockUnderBar({ largeTitle = false, children }: { largeTitle?: boolean; children: ReactNode }) {
  const header = useHeaderHeight();
  const { top } = useSafeAreaInsets();
  // Android's bar is opaque and the list starts below it, so rows dock at the list's own top there.
  const value = Platform.OS === "ios" ? { dockAt: largeTitle ? top + INLINE_BAR : header, rest: -header } : { dockAt: 0, rest: 0 };
  return <DockContext.Provider value={value}>{children}</DockContext.Provider>;
}

type Props = { nextHeaderLayoutY?: number; onLayout: (e: LayoutChangeEvent) => void; scrollAnimatedValue: Animated.Value; children?: ReactNode };

/**
 * `StickyHeaderComponent` for a ScrollView: React Native's own sticky header, docked under the bar instead of at the
 * scroll view's top. It rides the native-driven scroll value, so it moves in the scroll's own frame and never wobbles.
 */
export const DockedHeader = forwardRef<any, Props>(function DockedHeader({ nextHeaderLayoutY, onLayout, scrollAnimatedValue, children }, ref) {
  const { dockAt, rest } = useContext(DockContext);
  const [layout, setLayout] = useState<{ y: number; h: number } | null>(null);
  // ScrollView reports the next sticky row's y through this ref method, not through the prop.
  const [nextY, setNextY] = useState(nextHeaderLayoutY);
  useEffect(() => setNextY(nextHeaderLayoutY), [nextHeaderLayoutY]);
  const attach = (node: any) => {
    if (node) node.setNextHeaderY = setNextY;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };
  useEffect(() => {
    if (seeded.has(scrollAnimatedValue)) return;
    seeded.add(scrollAnimatedValue);
    scrollAnimatedValue.setValue(rest);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollAnimatedValue]);
  let translateY: Animated.AnimatedInterpolation<number> | number = 0;
  if (layout) {
    const start = layout.y - dockAt;
    const end = nextY != null ? Math.max(start + 1, nextY - layout.h - dockAt) : start + 1e5;
    translateY = scrollAnimatedValue.interpolate({ inputRange: [start, end], outputRange: [0, end - start], extrapolate: "clamp" });
  }
  return (
    <Animated.View
      ref={attach}
      collapsable={false}
      onLayout={(e) => {
        setLayout({ y: e.nativeEvent.layout.y, h: e.nativeEvent.layout.height });
        onLayout(e);
      }}
      style={{ zIndex: 10, transform: [{ translateY }] }}
    >
      {children}
    </Animated.View>
  );
});
