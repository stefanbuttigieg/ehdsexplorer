import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from "react";
import {
  BackHandler,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  scrollTo,
  useAnimatedProps,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";

import { useReduceMotion } from "@/lib/motion";
import { radius as themeRadius, useThemeColors } from "@/lib/theme";

export type ExpandCardProps = {
  /** The card's own content; the same face becomes the top of the story, reflowing as it widens. */
  face: ReactNode;
  /** The story below the face, shown once the card has grown to full screen. */
  children: ReactNode;
  accessibilityLabel: string;
  /** Size and corner of the card in the feed, e.g. `{ height: 420 }`. */
  style?: StyleProp<ViewStyle>;
  onOpen?: () => void;
  onClose?: () => void;
};

type Frame = { x: number; y: number; width: number; height: number };
type Story = { id: number; face: ReactNode; body: ReactNode; frame: Frame; corner: number; onClose?: () => void };
type Host = { shownId: number | null; open: (story: Story) => void };

const HostContext = createContext<Host | null>(null);

const OPEN = { dampingRatio: 0.86, duration: 760 };
const CLOSE = { dampingRatio: 0.92, duration: 700 };
const PRESS = { dampingRatio: 1, duration: 220 };
// Pull (pt) at which the story has shrunk as far as it goes, and the pull that dismisses it on release.
const PULL_RANGE = 320;
const DISMISS_PULL = 90;
const BLUR = 40;

const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

let nextStoryId = 0;

/** Hosts the story an ExpandCard grows into, above every screen and the tab bar. The root layout mounts it. */
export function ExpandHost({ children }: { children: ReactNode }) {
  const [story, setStory] = useState<Story | null>(null);
  const [shown, setShown] = useState(false);
  const openStory = useRef<Story | null>(null);

  const open = useCallback((next: Story) => {
    openStory.current = next;
    setShown(false);
    setStory(next);
  }, []);
  const onShown = useCallback(() => setShown(true), []);
  const onClosed = useCallback(() => {
    const closed = openStory.current;
    openStory.current = null;
    setStory(null);
    setShown(false);
    closed?.onClose?.();
  }, []);
  const value = useMemo(() => ({ shownId: story && shown ? story.id : null, open }), [open, shown, story]);

  return (
    <HostContext.Provider value={value}>
      <View style={styles.root}>
        {children}
        {story ? <StoryOverlay key={story.id} story={story} onShown={onShown} onClosed={onClosed} /> : null}
      </View>
    </HostContext.Provider>
  );
}

/** A card that grows in place into a full-screen story: its face becomes the story's top and drags back home. */
export function ExpandCard({ face, children, accessibilityLabel, style, onOpen, onClose }: ExpandCardProps) {
  const host = useContext(HostContext);
  const [id] = useState(() => ++nextStoryId);
  const shell = useRef<ComponentRef<typeof View>>(null);
  const press = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));
  const flat = StyleSheet.flatten(style);
  const corner = typeof flat?.borderRadius === "number" ? flat.borderRadius : themeRadius.card;

  return (
    <View
      ref={shell}
      collapsable={false}
      style={[{ borderRadius: corner }, style, host?.shownId === id && styles.hidden]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint="Opens the full story"
        onPressIn={() => {
          press.value = withSpring(0.97, PRESS);
        }}
        onPressOut={() => {
          press.value = withSpring(1, PRESS);
        }}
        onPress={() =>
          shell.current?.measureInWindow((x, y, width, height) => {
            onOpen?.();
            host?.open({ id, face, body: children, frame: { x, y, width, height }, corner, onClose });
          })
        }
        style={styles.grow}
      >
        <Animated.View style={[styles.grow, { borderRadius: corner, overflow: "hidden" }, pressStyle]}>
          {face}
        </Animated.View>
      </Pressable>
    </View>
  );
}

type OverlayProps = { story: Story; onShown: () => void; onClosed: () => void };

function StoryOverlay({ story, onShown, onClosed }: OverlayProps) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const reduced = useReduceMotion();
  const { frame, corner } = story;
  const progress = useSharedValue(reduced ? 1 : 0);
  const fade = useSharedValue(0);
  const pull = useSharedValue(0);
  const scroller = useAnimatedRef<Animated.ScrollView>();
  const [settled, setSettled] = useState(false);
  const laidOut = useRef(false);

  const close = useCallback(
    (velocity: number) => {
      "worklet";
      const done = (finished?: boolean) => {
        "worklet";
        if (finished) scheduleOnRN(onClosed);
      };
      if (reduced) {
        fade.value = withTiming(0, { duration: 180 }, done);
        return;
      }
      scrollTo(scroller, 0, 0, true);
      progress.value = withSpring(0, { ...CLOSE, velocity }, done);
    },
    [fade, onClosed, progress, reduced, scroller],
  );
  const closeFromJS = useCallback(() => scheduleOnUI(close, 0), [close]);

  // A new face (symbols, images) takes a frame or two to draw, so the card stays in place until the story's copy has.
  const reveal = useCallback(() => {
    if (laidOut.current) return;
    laidOut.current = true;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        onShown();
        if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        const finish = (finished?: boolean) => {
          "worklet";
          if (finished) scheduleOnRN(setSettled, true);
        };
        if (reduced) fade.value = withTiming(1, { duration: 200 }, finish);
        else {
          fade.value = 1;
          progress.value = withSpring(1, OPEN, finish);
        }
      }),
    );
  }, [fade, onShown, progress, reduced]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      closeFromJS();
      return true;
    });
    return () => sub.remove();
  }, [closeFromJS]);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      pull.value = Math.max(0, -event.contentOffset.y);
    },
    onEndDrag: (event) => {
      const speed = event.velocity?.y ?? 0;
      if (pull.value > DISMISS_PULL || (pull.value > 24 && speed < -0.8)) close((speed * 1000) / H);
    },
  });

  const sheetStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const shrink = Math.min(pull.value / PULL_RANGE, 1);
    return {
      left: interpolate(p, [0, 1], [frame.x, 0]),
      top: interpolate(p, [0, 1], [frame.y, 0]),
      width: interpolate(p, [0, 1], [frame.width, W]),
      height: interpolate(p, [0, 1], [frame.height, H]),
      borderRadius: Math.max(corner * (1 - p), shrink * 38),
      opacity: fade.value,
      transform: [{ scale: 1 - shrink * 0.2 }],
    };
  });
  const heroStyle = useAnimatedStyle(() => ({
    height: interpolate(progress.value, [0, 1], [frame.height, (frame.height * W) / frame.width]),
  }));
  const bodyStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.55, 1], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(progress.value, [0.55, 1], [16, 0], Extrapolation.CLAMP) }],
  }));
  const closeStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(progress.value, [0.7, 1], [0, 1], Extrapolation.CLAMP) *
      fade.value *
      (1 - Math.min(pull.value / PULL_RANGE, 1)),
  }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: Math.min(Math.max(progress.value, 0), 1) * fade.value }));
  // A visual effect view under a parent with alpha below 1 stops blurring, so native animates the blur's intensity.
  const blurProps = useAnimatedProps(() => ({
    intensity: BLUR * Math.min(Math.max(progress.value, 0), 1) * fade.value,
  }));

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal onAccessibilityEscape={closeFromJS}>
      <StatusBar hidden animated />
      {Platform.OS === "ios" ? (
        <AnimatedBlurView
          tint="systemUltraThinMaterialDark"
          animatedProps={blurProps}
          style={StyleSheet.absoluteFill}
        />
      ) : (
        // Web blurs with backdrop-filter; Android ignores it and keeps Material's plain scrim (styles.dim below).
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.webBlur, backdropStyle]} />
      )}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dim, backdropStyle]} />
      <Animated.View style={[styles.sheet, sheetStyle]}>
        <Animated.ScrollView
          ref={scroller}
          onScroll={onScroll}
          scrollEventThrottle={16}
          scrollEnabled={settled}
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          style={styles.grow}
          contentContainerStyle={styles.grow}
        >
          <Animated.View collapsable={false} onLayout={reveal} style={[styles.hero, heroStyle]}>
            {story.face}
          </Animated.View>
          <Animated.View
            style={[{ width: W, minHeight: H * 0.5, flexGrow: 1, backgroundColor: colors.card }, bodyStyle]}
          >
            {story.body}
          </Animated.View>
        </Animated.ScrollView>
        <Animated.View style={[styles.close, { top: insets.top + 4 }, closeStyle]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={10}
            onPress={closeFromJS}
            style={styles.closeHit}
          >
            <SymbolView
              name={{ ios: "xmark", android: "close", web: "close" }}
              size={13}
              weight="bold"
              tintColor="#ffffff"
            />
          </Pressable>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  grow: { flexGrow: 1 },
  hidden: { opacity: 0 },
  dim: { backgroundColor: "rgba(0,0,0,0.18)" },
  webBlur: { backdropFilter: "blur(24px)" } as ViewStyle,
  sheet: { position: "absolute", overflow: "hidden" },
  hero: { width: "100%" },
  close: { position: "absolute", right: 16 },
  closeHit: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(0,0,0,0.38)",
    alignItems: "center",
    justifyContent: "center",
  },
});
