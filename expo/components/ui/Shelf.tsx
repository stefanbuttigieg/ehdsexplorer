import { type ReactNode, type Ref, useImperativeHandle, useMemo, useRef } from "react";
import { Animated, type ScrollViewInstance, View } from "react-native";

import { space } from "@/lib/theme";

export type ShelfHandle = { scrollToIndex: (index: number, options?: { animated?: boolean }) => void };

export type ShelfProps<T> = {
  data: readonly T[];
  keyExtractor: (item: T, index: number) => string;
  renderItem: (item: T, index: number) => ReactNode;
  /** Width of one item. Leave the next item 30–60 pt of the screen so it peeks. */
  itemWidth: number;
  gap?: number;
  /** Leading and trailing padding; every snap rests the item at this inset. */
  inset?: number;
  /** `lift` eases items away from the resting slot down to 93%; `none` keeps every item flat. */
  effect?: "lift" | "none";
  onIndexChange?: (index: number) => void;
  accessibilityLabel?: string;
  ref?: Ref<ShelfHandle>;
};

/** A horizontal row that snaps one item per flick with UIKit's own deceleration; each item stays its own VoiceOver element. */
export function Shelf<T>({
  data,
  keyExtractor,
  renderItem,
  itemWidth,
  gap = space.item,
  inset = space.margin,
  effect = "none",
  onIndexChange,
  accessibilityLabel,
  ref,
}: ShelfProps<T>) {
  const stride = itemWidth + gap;
  const scroller = useRef<ScrollViewInstance>(null);
  const x = useRef(new Animated.Value(0)).current;
  const index = useRef(0);
  const onScroll = useMemo(
    () => Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: true }),
    [x],
  );
  const settle = (offset: number) => {
    const i = Math.min(data.length - 1, Math.max(0, Math.round(offset / stride)));
    if (i === index.current) return;
    index.current = i;
    onIndexChange?.(i);
  };
  useImperativeHandle(ref, () => ({
    scrollToIndex: (i, options) => {
      // An unanimated scroll ends with no momentum event, so the index is reported here.
      settle(i * stride);
      scroller.current?.scrollTo({ x: i * stride, y: 0, animated: options?.animated ?? true });
    },
  }));

  return (
    <Animated.ScrollView
      ref={scroller}
      horizontal
      accessibilityLabel={accessibilityLabel}
      showsHorizontalScrollIndicator={false}
      snapToInterval={stride}
      decelerationRate="fast"
      disableIntervalMomentum
      scrollsToTop={false}
      onScroll={onScroll}
      scrollEventThrottle={1}
      onMomentumScrollEnd={(e) => settle(e.nativeEvent.contentOffset.x)}
      contentContainerStyle={{ paddingHorizontal: inset, gap }}
    >
      {data.map((item, i) => (
        <ShelfItem key={keyExtractor(item, i)} i={i} x={x} stride={stride} width={itemWidth} lift={effect === "lift"}>
          {renderItem(item, i)}
        </ShelfItem>
      ))}
    </Animated.ScrollView>
  );
}

function ShelfItem({
  i,
  x,
  stride,
  width,
  lift,
  children,
}: {
  i: number;
  x: Animated.Value;
  stride: number;
  width: number;
  lift: boolean;
  children: ReactNode;
}) {
  const scale = useMemo(
    () =>
      lift
        ? x.interpolate({
            inputRange: [(i - 1) * stride, i * stride, (i + 1) * stride],
            outputRange: [0.93, 1, 0.93],
            extrapolate: "clamp",
          })
        : null,
    [x, i, stride, lift],
  );
  if (!scale) return <View style={{ width }}>{children}</View>;
  return <Animated.View style={{ width, transform: [{ scale }] }}>{children}</Animated.View>;
}
