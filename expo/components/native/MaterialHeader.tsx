import type { NativeStackHeaderProps } from "expo-router/native-stack";
import { SymbolView } from "expo-symbols";
import { type ComponentRef, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import {
  type ColorValue,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  type TextStyle,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedStyle,
  useDerivedValue,
  useScrollOffset,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { useMaterial } from "@/lib/material";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const BAR = 64;
const SEARCH_KEYBOARD = { text: "default", phone: "phone-pad", number: "numeric", email: "email-address" } as const;
const NEVER = 1e9;

/**
 * Android's top app bar, Material 3: a 64 dp row (back, title, actions), and under it the large title row when the
 * screen sets `headerLargeTitleEnabled`, the way iOS shows its large title. Search comes from `headerSearchBarOptions`.
 *
 * Over the screen's scroll view the large title and search scroll away with the content and the title moves into
 * the bar, like Material's medium and large top app bars; the bar takes a tonal fill once content passes under it.
 * The scroll view is found in the screen, so screens written for iOS (`contentInsetAdjustmentBehavior`) need nothing
 * more. Without one, or when it doesn't start right under the header, the header stays as laid out.
 */
export function MaterialHeader({ options, route, back, navigation }: NativeStackHeaderProps) {
  const insets = useSafeAreaInsets();
  const m = useMaterial();
  const c = useThemeColors();
  const [query, setQuery] = useState("");
  const transparent = Boolean(options.headerTransparent);
  const large = Boolean(options.headerLargeTitleEnabled ?? options.headerLargeTitle) && !transparent;
  const title = typeof options.headerTitle === "string" ? options.headerTitle : (options.title ?? route.name);
  const background = transparent
    ? "transparent"
    : ((StyleSheet.flatten(options.headerStyle) as { backgroundColor?: ColorValue } | undefined)?.backgroundColor ??
      (StyleSheet.flatten(options.contentStyle) as { backgroundColor?: ColorValue } | undefined)?.backgroundColor ??
      c.background);
  const tint = String(options.headerTintColor ?? m?.onSurface ?? c.foreground);
  const titleStyle = StyleSheet.flatten(options.headerTitleStyle as StyleProp<TextStyle>) as TextStyle | undefined;
  const largeStyle = StyleSheet.flatten(options.headerLargeTitleStyle as StyleProp<TextStyle>) as TextStyle | undefined;
  const left = options.headerLeft?.({ tintColor: tint, canGoBack: Boolean(back), label: back?.title });
  const right = options.headerRight?.({ tintColor: tint, canGoBack: Boolean(back) });
  const showBack = Boolean(back) && options.headerBackVisible !== false && !left;
  const customTitle =
    typeof options.headerTitle === "function" ? options.headerTitle({ children: title, tintColor: tint }) : null;
  const search = options.headerSearchBarOptions;
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const setSearchText = (text: string) => {
    setQuery(text);
    search?.onChangeText?.({ nativeEvent: { text } } as never);
  };
  const cancelSearch = () => {
    setSearchText("");
    input.current?.blur();
    search?.onCancelButtonPress?.({} as never);
  };
  // The commands the native search bar's ref offers.
  useImperativeHandle(search?.ref as never, () => ({
    focus: () => input.current?.focus(),
    blur: () => input.current?.blur(),
    setText: setSearchText,
    clearText: () => setSearchText(""),
    cancelSearch,
    toggleCancelButton: () => {},
  }));
  const extended = (large || Boolean(search)) && !transparent;
  const ripple = { color: m?.onSurfaceVariant ? `${m.onSurfaceVariant.slice(0, 7)}29` : undefined, borderless: true, radius: 24 };

  const rootRef = useRef<ComponentRef<typeof View>>(null);
  const [target, setTarget] = useState<ScrollTarget | null>(null);
  const [extension, setExtension] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const offset = useSharedValue(0);
  const extensionHeight = useSharedValue(0);
  const titleHeight = useSharedValue(0);
  const collapsing = target !== null && extended && extension > 0;

  useLayoutEffect(() => {
    if (transparent) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    // The screen's content can swap its scroll view at any time (loading, empty state), so look again while focused.
    const look = () => {
      const header = rootRef.current as unknown as DomNode | null;
      if (header) setTarget((current) => (current?.view.isConnected ? current : findScrollTarget(header)));
    };
    const start = () => {
      look();
      timer ??= setInterval(look, 400);
    };
    const stop = () => {
      clearInterval(timer);
      timer = undefined;
    };
    start();
    const offFocus = navigation.addListener("focus", start);
    const offBlur = navigation.addListener("blur", stop);
    return () => {
      stop();
      offFocus();
      offBlur();
    };
  }, [navigation, transparent]);

  // The inset lands in the commit that shrinks the header to its 64 dp bar, so the content keeps its place on screen.
  useLayoutEffect(() => {
    if (!collapsing || !target) return;
    target.content.setNativeProps({ style: { borderTopWidth: extension, borderTopColor: "transparent" } });
    target.refresh?.setNativeProps({ progressViewOffset: extension });
    return () => {
      if (!target.view.isConnected) return;
      target.content.setNativeProps({ style: { borderTopWidth: 0 } });
      target.refresh?.setNativeProps({ progressViewOffset: 0 });
    };
  }, [collapsing, target, extension]);

  useAnimatedReaction(
    () => collapsing && titleHeight.value > 0 && offset.value >= titleHeight.value,
    (now, before) => {
      if (now !== before) scheduleOnRN(setCollapsed, now);
    },
    [collapsing],
  );

  const fillFrom = useDerivedValue(() => (!extended ? 0 : collapsing ? extensionHeight.value : NEVER));
  const barTitleStyle = useBarTitleStyle(offset, titleHeight);
  const extensionMotion = useAnimatedStyle(() => ({
    transform: [{ translateY: -Math.min(Math.max(offset.value, 0), extensionHeight.value) }],
  }));

  const barTitle = customTitle ?? (
    <Text accessibilityRole="header" numberOfLines={1} style={[styles.title, { color: tint }, titleStyle]}>
      {title}
    </Text>
  );

  return (
    <View ref={rootRef}>
      <View style={[styles.bar, { backgroundColor: background, paddingTop: insets.top }]}>
        {transparent ? null : <ScrollFill offset={offset} from={fillFrom} color={inkTint(m?.onSurface ?? c.foreground)} />}
        <View style={styles.row}>
          {showBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back"
              onPress={navigation.goBack}
              android_ripple={ripple}
              style={styles.icon}
            >
              <SymbolView {...symbolProps("arrow.left")} size={24} tintColor={tint} />
            </Pressable>
          ) : null}
          {left}
          <View style={[styles.titleSlot, { paddingLeft: showBack || left ? 4 : 12 }]}>
            {!large ? (
              barTitle
            ) : collapsing ? (
              <Animated.View
                importantForAccessibility={collapsed ? "auto" : "no-hide-descendants"}
                style={barTitleStyle}
              >
                {barTitle}
              </Animated.View>
            ) : null}
          </View>
          <View style={styles.actions}>{right}</View>
        </View>
      </View>
      {extended ? (
        <View
          onLayout={(e) => {
            extensionHeight.value = e.nativeEvent.layout.height;
            setExtension(e.nativeEvent.layout.height);
          }}
          style={collapsing ? [styles.floating, { top: insets.top + BAR }] : undefined}
        >
          <Animated.View style={[{ backgroundColor: background }, collapsing ? extensionMotion : null]}>
            {large ? (
              <Text
                accessibilityRole="header"
                importantForAccessibility={collapsed ? "no-hide-descendants" : "auto"}
                numberOfLines={2}
                onLayout={(e) => {
                  titleHeight.value = e.nativeEvent.layout.height;
                }}
                style={[styles.largeTitle, { color: titleStyle?.color ?? tint }, largeStyle]}
              >
                {title}
              </Text>
            ) : null}
            {search ? (
              <View style={[styles.search, { backgroundColor: m?.surfaceContainerHigh ?? c.muted }]}>
                <SymbolView {...symbolProps("magnifyingglass")} size={22} tintColor={m?.onSurfaceVariant ?? c.mutedForeground} />
                <TextInput
                  ref={input}
                  value={query}
                  onChangeText={setSearchText}
                  onSubmitEditing={(e) => search.onSearchButtonPress?.({ nativeEvent: { text: e.nativeEvent.text } } as never)}
                  onFocus={() => search.onFocus?.({} as never)}
                  onBlur={() => search.onBlur?.({} as never)}
                  autoFocus={search.autoFocus}
                  autoCapitalize={search.autoCapitalize === "systemDefault" ? undefined : search.autoCapitalize}
                  keyboardType={SEARCH_KEYBOARD[search.inputType ?? "text"]}
                  placeholder={search.placeholder ?? "Search"}
                  placeholderTextColor={m?.onSurfaceVariant ?? c.mutedForeground}
                  returnKeyType="search"
                  style={[styles.searchInput, { color: m?.onSurface ?? c.foreground }]}
                />
                {query ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={12} onPress={cancelSearch}>
                    <SymbolView {...symbolProps("xmark")} size={22} tintColor={m?.onSurfaceVariant ?? c.mutedForeground} />
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </Animated.View>
        </View>
      ) : null}
      {target ? <ScrollOffset key={target.id} view={target.view} offset={offset} /> : null}
    </View>
  );
}

/** The bar's small title, rising in as the large title (`titleHeight` tall) passes under the bar. */
export function useBarTitleStyle(offset: SharedValue<number>, titleHeight: SharedValue<number>) {
  return useAnimatedStyle(() => {
    const h = titleHeight.value;
    if (h <= 0) return { opacity: 0 };
    const range = [h * 0.55, h];
    return {
      opacity: interpolate(offset.value, range, [0, 1], Extrapolation.CLAMP),
      transform: [{ translateY: interpolate(offset.value, range, [8, 0], Extrapolation.CLAMP) }],
    };
  });
}

/** Material's on-scroll container color: a tonal fill over the bar once `offset` passes `from`. */
export function ScrollFill({ offset, from, color }: { offset: SharedValue<number>; from: SharedValue<number>; color: string }) {
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(offset.value, [from.value, from.value + 12], [0, 1], Extrapolation.CLAMP),
  }));
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color }, style]} />;
}

/** Ink at 6% over whatever ground the bar has, so the fill reads as a tone of it. */
export function inkTint(ink: string) {
  return `${ink.slice(0, 7)}0F`;
}

// React Native's DOM node API on host instances, the part this file reads.
type DomNode = {
  readonly tagName: string;
  readonly isConnected: boolean;
  readonly scrollTop: number;
  readonly parentElement: DomNode | null;
  readonly nextElementSibling: DomNode | null;
  readonly firstElementChild: DomNode | null;
  readonly children: ArrayLike<DomNode>;
  getBoundingClientRect(): { top: number; bottom: number };
  setNativeProps(props: object): void;
  __internalInstanceHandle?: { memoizedProps?: { style?: StyleProp<ViewStyle> } };
};

type ScrollTarget = { id: number; view: DomNode; content: DomNode; refresh: DomNode | null };

let nextTargetId = 1;

/** The screen's vertical scroll view whose top meets the header, searched level by level under the header's slot. */
function findScrollTarget(header: DomNode): ScrollTarget | null {
  try {
    const slot = header.parentElement;
    if (!slot) return null;
    const top = slot.getBoundingClientRect().bottom;
    let level: DomNode[] = [];
    for (let node = slot.nextElementSibling; node; node = node.nextElementSibling) level.push(node);
    for (let depth = 0; depth < 16 && level.length > 0; depth++) {
      const next: DomNode[] = [];
      for (const node of level) {
        if (Math.abs(node.getBoundingClientRect().top - top) > 1) continue;
        if (node.tagName === "RN:ScrollView") {
          const content = node.firstElementChild;
          if (!content || isInverted(node)) return null;
          const parent = node.parentElement;
          return {
            id: nextTargetId++,
            view: node,
            content,
            refresh: parent?.tagName === "RN:AndroidSwipeRefreshLayout" ? parent : null,
          };
        }
        next.push(...Array.from(node.children));
      }
      level = next;
    }
  } catch {
    // Without the DOM node API the header keeps its fixed layout.
  }
  return null;
}

// An inverted list (a chat) starts at the bottom, where the inset would open a gap.
function isInverted(node: DomNode): boolean {
  const transform = StyleSheet.flatten(node.__internalInstanceHandle?.memoizedProps?.style)?.transform;
  return (
    Array.isArray(transform) &&
    transform.some((t) => {
      const flip = t as { scale?: number; scaleY?: number };
      return flip.scale === -1 || flip.scaleY === -1;
    })
  );
}

function ScrollOffset({ view, offset }: { view: DomNode; offset: SharedValue<number> }) {
  const ref = useAnimatedRef<View>();
  // Before useScrollOffset's effect subscribes, so it subscribes to this view.
  useLayoutEffect(() => {
    offset.value = view.scrollTop;
    ref(view as never);
    return () => {
      offset.value = 0;
    };
  }, [view, offset, ref]);
  useScrollOffset(ref, offset);
  return null;
}

const styles = StyleSheet.create({
  bar: { zIndex: 2 },
  row: { height: BAR, flexDirection: "row", alignItems: "center", paddingHorizontal: 4 },
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  titleSlot: { flex: 1, justifyContent: "center" },
  title: { fontSize: 22, lineHeight: 28 },
  actions: { flexDirection: "row", alignItems: "center", paddingRight: 4 },
  floating: { position: "absolute", left: 0, right: 0, zIndex: 1 },
  // Material 3 Expressive headline-medium-emphasized, so the title outranks bold content under it as iOS's does.
  largeTitle: { fontSize: 28, lineHeight: 36, fontWeight: "500", paddingHorizontal: 16, paddingBottom: 12 },
  search: {
    height: 56,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 28,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  searchInput: { flex: 1, fontSize: 16 },
});
