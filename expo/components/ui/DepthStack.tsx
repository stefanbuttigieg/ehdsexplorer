import { type ReactNode, type Ref, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import {
  Animated,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from "react-native";

import { tick } from "@/lib/haptics";
import { useReduceMotion } from "@/lib/motion";
import { hairline, radius as themeRadius, space, useAppColorScheme, useThemeColors } from "@/lib/theme";

export type DepthStackDirection = "down" | "up" | "left";
export type DepthStackPeek = "hint" | "identity";

/** Points of each layer behind that show above the front card. `identity` fits a one-line header strip. */
export const depthPeek = { hint: 10, identity: 52 } as const;

// Apple Wallet's deck, measured: each layer behind is about 4% narrower.
const HINT_SCALE = [1, 0.955, 0.917, 0.879, 0.879] as const;
const IDENTITY_SCALE = [1, 1, 1, 1, 1] as const;
const BEHIND = 3;
// The leaving card follows the finger for the first stretch of the page, then drops a little further as it shrinks and
// fades, gone a third of the way through. Its caption rolls over the same stretch.
const LEAVE_FOLLOW = 0.08;
const LEAVE_GONE = 0.34;
const LEAVE_DROP = 0.08;
const LEAVE_SCALE = 0.94;

export type DepthStackHandle = {
  /** Brings `index` to the front with UIKit's scroll animation. A fractional index rests between two cards. */
  scrollToIndex: (index: number, options?: { animated?: boolean }) => void;
};

export type DepthStackProps<T> = {
  data: readonly T[];
  keyExtractor: (item: T, index: number) => string;
  /** The card face. It fills a rounded, clipped frame; the stack draws the edge and the shadow. */
  renderItem: (item: T, index: number) => ReactNode;
  /** Text under the face that belongs to the object, like a pass's activity. It travels with its card and shows only on
   * the front one. */
  renderDetail?: (item: T, index: number) => ReactNode;
  /** Text about the front item, kept off the cards: a fixed slot under the stack whose text rolls to the next item's as
   * the cards move. For covers and photos whose face should stay clean. Text only, at a fixed line count; actions sit
   * beside the stack and act on `onIndexChange`'s item. */
  renderCaption?: (item: T, index: number) => ReactNode;
  /** `down`: dragging down advances and the front card drops with the finger. `up`: dragging up advances while
   * the front card still drops. `left`: dragging toward the leading edge advances. */
  direction?: DepthStackDirection;
  peek?: DepthStackPeek;
  /** Face width over height. */
  aspectRatio?: number;
  initialIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Double tap with VoiceOver, or a tap on the front card's face. */
  onOpen?: (item: T, index: number) => void;
  accessibilityLabel: string;
  /** What VoiceOver reads for the front card, e.g. "Blue Train by John Coltrane". */
  describe: (item: T) => string;
  corner?: number;
  /** Side margin inside each page; the stack itself spans its parent's width. */
  inset?: number;
  ref?: Ref<DepthStackHandle>;
};

export function DepthStack<T>({
  data,
  keyExtractor,
  renderItem,
  renderDetail,
  renderCaption,
  direction = "down",
  peek = "hint",
  aspectRatio = 1,
  initialIndex = 0,
  onIndexChange,
  onOpen,
  accessibilityLabel,
  describe,
  corner = themeRadius.control,
  inset = space.margin,
  ref,
}: DepthStackProps<T>) {
  const vertical = direction !== "left";
  const n = data.length;
  const last = Math.max(0, n - 1);
  const reduceMotion = useReduceMotion();
  const scheme = useAppColorScheme();
  const colors = useThemeColors();
  const scroller = useRef<ScrollViewInstance>(null);
  const offset = useRef(new Animated.Value(0)).current;
  const start = useRef<{ x: number; y: number } | null>(null);
  const [width, setWidth] = useState(0);
  const [detailHeight, setDetailHeight] = useState(renderDetail ? -1 : 0);
  const [captionHeight, setCaptionHeight] = useState(renderCaption ? -1 : 0);
  const fitCaption = (h: number) => setCaptionHeight((seen) => Math.max(seen, Math.ceil(h)));
  const [front, setFront] = useState(() => Math.min(last, Math.max(0, initialIndex)));
  const frontRef = useRef(front);

  const step = depthPeek[peek];
  const reserve = step * BEHIND;
  const faceWidth = Math.max(0, width - inset * 2);
  const faceHeight = faceWidth / aspectRatio;
  const cardHeight = faceHeight + (renderDetail ? space.inset + Math.max(0, detailHeight) : 0);
  const height = reserve + cardHeight;
  const captionBlock = renderCaption ? space.inset + Math.max(0, captionHeight) : 0;
  const L = vertical ? height : width;
  const ready = width > 0 && detailHeight >= 0 && captionHeight >= 0;

  // Page of card k: `down` keeps the first card in the last page so a downward drag (offset falling) advances.
  const pageOf = (k: number) => (direction === "down" ? last - k : k);
  const offsetFor = (k: number) => pageOf(k) * L;
  if (ready && !start.current) {
    const o = offsetFor(front);
    start.current = vertical ? { x: 0, y: o } : { x: o, y: 0 };
    // The native value only moves on the first scroll event; seed it so the first frame is right.
    offset.setValue(o);
  }

  const position = useMemo(
    () =>
      offset.interpolate({
        inputRange: [0, Math.max(1, last * L)],
        outputRange: direction === "down" ? [last, 0] : [0, last],
        extrapolate: "clamp",
      }),
    [offset, last, L, direction],
  );
  const onScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: vertical ? { y: offset } : { x: offset } } }], {
        useNativeDriver: true,
      }),
    [offset, vertical],
  );

  const show = (k: number) => {
    frontRef.current = k;
    setFront(k);
    onIndexChange?.(k);
  };
  const scrollTo = (index: number, animated: boolean) => {
    const target = Math.min(last, Math.max(0, index));
    const o = pageOf(target) * L;
    scroller.current?.scrollTo({ x: vertical ? 0 : o, y: vertical ? o : 0, animated });
  };
  useImperativeHandle(ref, () => ({
    scrollToIndex: (index, options) => {
      const animated = (options?.animated ?? true) && !reduceMotion;
      // Update first so VoiceOver reads the new card, and the window holds it before the scroll lands.
      if (Number.isInteger(index) && index !== frontRef.current) show(Math.min(last, Math.max(0, index)));
      scrollTo(index, animated);
    },
  }));

  // Re-seat when items are added or removed, so the same card stays in front.
  const lastLength = useRef(n);
  useEffect(() => {
    if (lastLength.current === n || !ready) return;
    lastLength.current = n;
    const k = Math.min(last, frontRef.current);
    if (k !== frontRef.current) show(k);
    scrollTo(k, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, ready]);

  const settle = (o: number) => {
    const page = Math.round(o / L);
    const k = Math.min(last, Math.max(0, direction === "down" ? last - page : page));
    if (k === frontRef.current) return;
    show(k);
    tick();
  };
  const axisOffset = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    vertical ? e.nativeEvent.contentOffset.y : e.nativeEvent.contentOffset.x;

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w !== width) setWidth(w);
  };

  const current = data[front];
  const tone =
    scheme === "dark"
      ? { shade: 1.6, edge: "rgba(255,255,255,0.16)", lift: 0.5 }
      : { shade: 1, edge: "rgba(0,0,0,0.10)", lift: 0.16 };

  return (
    <View
      onLayout={onLayout}
      style={[styles.root, { height: ready ? height + captionBlock : undefined }]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: current ? `${describe(current)}, ${front + 1} of ${n}` : "Empty" }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }, { name: "activate" }]}
      onAccessibilityAction={(e) => {
        const name = e.nativeEvent.actionName;
        const next = (k: number) => {
          if (k < 0 || k > last) return;
          show(k);
          scrollTo(k, !reduceMotion);
        };
        if (name === "increment") next(front + 1);
        else if (name === "decrement") next(front - 1);
        else if (current) onOpen?.(current, front);
      }}
    >
      {renderDetail && detailHeight < 0 && faceWidth > 0 && current ? (
        <View
          style={[styles.measure, { width: faceWidth }]}
          onLayout={(e) => setDetailHeight(Math.ceil(e.nativeEvent.layout.height))}
        >
          {renderDetail(current, front)}
        </View>
      ) : null}
      {renderCaption && captionHeight < 0 && faceWidth > 0 && current ? (
        <View style={[styles.measure, { width: faceWidth }]} onLayout={(e) => fitCaption(e.nativeEvent.layout.height)}>
          {renderCaption(current, front)}
        </View>
      ) : null}
      {ready && start.current ? (
        <Animated.ScrollView
          ref={scroller}
          horizontal={!vertical}
          pagingEnabled
          onScroll={onScroll}
          scrollEventThrottle={1}
          onMomentumScrollEnd={(e) => settle(axisOffset(e))}
          onScrollEndDrag={(e) => {
            // A release with no momentum fires no momentum event.
            const v = vertical ? e.nativeEvent.velocity?.y : e.nativeEvent.velocity?.x;
            if (!v) settle(axisOffset(e));
          }}
          contentOffset={start.current}
          scrollsToTop={false}
          directionalLockEnabled
          contentInsetAdjustmentBehavior="never"
          removeClippedSubviews={false}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          style={[styles.visible, { height }]}
          contentContainerStyle={vertical ? { height: n * L } : { width: n * L }}
        >
          {data.map((item, k) =>
            k < front - 1 || k > front + BEHIND + 1 ? null : (
              <DepthCard
                key={keyExtractor(item, k)}
                k={k}
                page={pageOf(k)}
                position={position}
                L={L}
                direction={direction}
                step={step}
                scales={peek === "hint" ? HINT_SCALE : IDENTITY_SCALE}
                shadeStep={(peek === "hint" ? 0.07 : 0.04) * tone.shade}
                reduceMotion={reduceMotion}
                isFront={k === front}
                corner={corner}
                frame={{ inset, reserve, faceWidth, faceHeight, cardHeight }}
                maxFall={renderCaption && vertical ? space.inset + ((1 - LEAVE_SCALE) * cardHeight) / 2 : undefined}
                edge={tone.edge}
                lift={tone.lift}
                ground={colors.muted}
                onOpen={onOpen ? () => onOpen(item, k) : undefined}
                detail={renderDetail?.(item, k)}
              >
                {renderItem(item, k)}
              </DepthCard>
            ),
          )}
        </Animated.ScrollView>
      ) : null}
      {ready && renderCaption ? (
        <View
          pointerEvents="box-none"
          style={{ marginTop: space.inset, marginHorizontal: inset, height: captionHeight, overflow: "hidden" }}
        >
          {data.map((item, k) =>
            k < front - 2 || k > front + 2 ? null : (
              <RollingCaption
                key={keyExtractor(item, k)}
                k={k}
                position={position}
                roll={(direction === "left" ? -1 : 1) * (captionHeight + space.inset)}
                reduceMotion={reduceMotion}
                isFront={k === front}
                onHeight={fitCaption}
              >
                {renderCaption(item, k)}
              </RollingCaption>
            ),
          )}
        </View>
      ) : null}
    </View>
  );
}

/** One item's caption in the fixed slot. Positive `roll` sends the leaving caption down and brings the next from above. */
function RollingCaption({
  k,
  position,
  roll,
  reduceMotion,
  isFront,
  onHeight,
  children,
}: {
  k: number;
  position: Animated.AnimatedInterpolation<number>;
  roll: number;
  reduceMotion: boolean;
  isFront: boolean;
  onHeight: (h: number) => void;
  children: ReactNode;
}) {
  const motion = useMemo(() => {
    const window = [k - 1 + LEAVE_FOLLOW, k - 1 + LEAVE_GONE, k + LEAVE_FOLLOW, k + LEAVE_GONE];
    if (reduceMotion) {
      return {
        translateY: 0,
        opacity: position.interpolate({ inputRange: window, outputRange: [0, 1, 1, 0], extrapolate: "clamp" }),
      };
    }
    return {
      translateY: position.interpolate({ inputRange: window, outputRange: [-roll, 0, 0, roll], extrapolate: "clamp" }),
      opacity: 1,
    };
  }, [position, k, roll, reduceMotion]);
  return (
    <Animated.View
      pointerEvents={isFront ? "box-none" : "none"}
      onLayout={(e) => onHeight(e.nativeEvent.layout.height)}
      style={[styles.caption, { opacity: motion.opacity, transform: [{ translateY: motion.translateY }] }]}
    >
      {children}
    </Animated.View>
  );
}

type Frame = { inset: number; reserve: number; faceWidth: number; faceHeight: number; cardHeight: number };

type CardProps = {
  k: number;
  page: number;
  position: Animated.AnimatedInterpolation<number>;
  L: number;
  direction: DepthStackDirection;
  step: number;
  scales: readonly number[];
  shadeStep: number;
  reduceMotion: boolean;
  isFront: boolean;
  corner: number;
  frame: Frame;
  /** The furthest the leaving card may drop on screen, so it never covers the caption under the stack. */
  maxFall?: number;
  edge: string;
  lift: number;
  /** Shows until the face's content has drawn, and gives the shadow its shape. */
  ground: string;
  onOpen?: () => void;
  detail?: ReactNode;
  children: ReactNode;
};

function DepthCard({
  k,
  page,
  position,
  L,
  direction,
  step,
  scales,
  shadeStep,
  reduceMotion,
  isFront,
  corner,
  frame,
  maxFall,
  edge,
  lift,
  ground,
  onOpen,
  detail,
  children,
}: CardProps) {
  const vertical = direction !== "left";
  const motion = useMemo(() => {
    // p = position − k: 0 in front, −1, −2, −3 behind, (0, 1] leaving.
    const ps = [-4, -3, -2, -1, 0, LEAVE_FOLLOW, LEAVE_GONE, 1];
    const at = ps.map((p) => k + p);
    // Where the scroll carries card k's slot along the axis, per unit of p.
    const carry = direction === "down" ? 1 : -1;
    const peekOf = (p: number) => -step * Math.min(BEHIND, -p);
    const scaleOf = (p: number) => {
      if (p <= 0) return scales[Math.min(4, -p)];
      if (reduceMotion) return 1;
      return p >= LEAVE_GONE ? LEAVE_SCALE - (1 - LEAVE_SCALE) * 0.3 : 1 - ((1 - LEAVE_SCALE) * p) / LEAVE_GONE;
    };
    // How far the leaving card has travelled with the gesture, on screen: with the finger at first, then slower.
    const most = Math.min((LEAVE_FOLLOW + LEAVE_DROP) * L, maxFall ?? Infinity);
    const fall = (p: number) => {
      if (p <= 0) return 0;
      if (p <= LEAVE_FOLLOW) return Math.min(LEAVE_FOLLOW * L, most * 0.6);
      return p >= LEAVE_GONE && maxFall == null ? most * 1.2 : most;
    };
    // transformOrigin is the top edge, so the leaving card's shrink is re-centred with a little extra drop.
    const recentre = (p: number) => (p > 0 ? ((1 - scaleOf(p)) * frame.cardHeight) / 2 : 0);
    // Cards behind cancel the scroll; the leaving card cancels it too and travels `fall` instead. It drops in both
    // vertical directions and leaves toward the leading edge in `left`.
    const along = ps.map((p) => {
      if (p <= 0) return -carry * p * L + (vertical ? peekOf(p) : 0);
      if (reduceMotion) return -carry * p * L;
      return vertical ? fall(p) - carry * p * L + recentre(p) : p * L - fall(p);
    });
    const across = ps.map((p) => (vertical ? 0 : p <= 0 ? peekOf(p) : reduceMotion ? 0 : recentre(p)));
    const translateAlong = position.interpolate({ inputRange: at, outputRange: along, extrapolate: "extend" });
    const translateAcross = position.interpolate({ inputRange: at, outputRange: across, extrapolate: "clamp" });
    const scale = position.interpolate({ inputRange: at, outputRange: ps.map(scaleOf), extrapolate: "clamp" });
    const opacity = reduceMotion
      ? position.interpolate({
          inputRange: [k - 4, k - 3, k, k + 0.6],
          outputRange: [0, 1, 1, 0],
          extrapolate: "clamp",
        })
      : position.interpolate({
          inputRange: [k - 4, k - 3, k, k + LEAVE_FOLLOW, k + LEAVE_GONE],
          outputRange: [0, 1, 1, 1, 0],
          extrapolate: "clamp",
        });
    const shade = position.interpolate({
      inputRange: [k - 3, k - 2, k - 1, k],
      outputRange: [shadeStep * 3, shadeStep * 2, shadeStep, 0],
      extrapolate: "clamp",
    });
    const shadow = position.interpolate({ inputRange: [k - 1, k], outputRange: [0, lift], extrapolate: "clamp" });
    const detailOpacity = position.interpolate({
      inputRange: [k - 1 + LEAVE_GONE, k - 0.4],
      outputRange: [0, 1],
      extrapolate: "clamp",
    });
    return { translateAlong, translateAcross, scale, opacity, shade, shadow, detailOpacity };
  }, [position, k, L, direction, step, scales, shadeStep, reduceMotion, frame.cardHeight, maxFall, lift, vertical]);

  const box = vertical
    ? { top: page * L + frame.reserve, left: frame.inset, width: frame.faceWidth, height: frame.cardHeight }
    : { top: frame.reserve, left: page * L + frame.inset, width: frame.faceWidth, height: frame.cardHeight };
  const translate = vertical
    ? [{ translateY: motion.translateAlong }, { translateX: motion.translateAcross }]
    : [{ translateX: motion.translateAlong }, { translateY: motion.translateAcross }];

  return (
    <Animated.View
      pointerEvents={isFront ? "box-none" : "none"}
      style={[
        styles.card,
        box,
        {
          zIndex: 1000 - k,
          opacity: motion.opacity,
          transformOrigin: "top",
          transform: [...translate, { scale: motion.scale }],
        },
      ]}
    >
      <Animated.View
        style={[
          styles.face,
          {
            width: frame.faceWidth,
            height: frame.faceHeight,
            borderRadius: corner,
            backgroundColor: ground,
            shadowOpacity: motion.shadow,
          },
        ]}
      >
        <View style={[StyleSheet.absoluteFill, { borderRadius: corner, overflow: "hidden" }]}>
          {onOpen && isFront ? (
            <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={onOpen}>
              {children}
            </Pressable>
          ) : (
            children
          )}
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: "#000", opacity: motion.shade }]}
          />
        </View>
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { borderRadius: corner, borderWidth: hairline, borderColor: edge }]}
        />
      </Animated.View>
      {detail ? (
        <Animated.View pointerEvents="none" style={{ marginTop: space.inset, opacity: motion.detailOpacity }}>
          {detail}
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { alignSelf: "stretch", zIndex: 1 },
  visible: { flex: 1, overflow: "visible" },
  measure: { position: "absolute", opacity: 0, left: 0, top: 0 },
  card: { position: "absolute" },
  caption: { position: "absolute", left: 0, right: 0, top: 0 },
  face: {
    shadowColor: "#000",
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
});
