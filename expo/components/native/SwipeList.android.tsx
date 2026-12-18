import * as Haptics from "expo-haptics";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { type ReactElement, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, useCompetingGestures, useLongPressGesture, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  LinearTransition,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { tick } from "@/lib/haptics";
import { useMaterial } from "@/lib/material";
import { rubberband, tempo } from "@/lib/motion";
import { symbolProps } from "@/lib/symbols";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

import { AnchoredMenu, type AnchoredMenuItem } from "./AnchoredMenu";
import { inkTint, ScrollFill, useBarTitleStyle } from "./MaterialHeader";
import type { SwipeAction, SwipeListProps } from "./types";

// Share of the row's width past which a release runs the swipe action.
const COMMIT = 0.35;
const SETTLE = { dampingRatio: 1, duration: tempo.card };

/**
 * A grouped list whose rows carry Material swipe actions and a row menu; it is the screen's scroll view.
 *
 * Each side swipes to one action (the first leading, and Delete or the first trailing), run on a release past a
 * third of the row; a destructive one slides the row out. Every action, and Move up / Move down when `onMove` is
 * set, is in the row's menu on touch and hold, and on an overflow button when the swipes don't cover them all.
 * `screenTitle` draws the screen's bar and large title, for a screen whose router header is hidden.
 */
export function SwipeList<T>({
  data,
  keyExtractor,
  renderRow,
  rowLabel,
  onDelete,
  deleteLabel = "Delete",
  trailing = [],
  leading = [],
  onMove,
  editing = false,
  title,
  footer,
  screenTitle,
  screenAction,
}: SwipeListProps<T>) {
  const c = useThemeColors();
  const m = useMaterial();
  const offset = useSharedValue(0);
  const titleHeight = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    offset.value = e.contentOffset.y;
  });
  const end: SwipeAction<T>[] = onDelete
    ? [{ label: deleteLabel, systemImage: "trash", destructive: true, onPress: onDelete }, ...trailing]
    : trailing;
  const actions = [...leading, ...end];
  const muted = m?.onSurfaceVariant ?? c.mutedForeground;
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      {screenTitle ? <ScreenBar title={screenTitle} action={screenAction} offset={offset} titleHeight={titleHeight} /> : null}
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingTop: screenTitle ? 0 : space.stack }]}
      >
        {screenTitle ? (
          <Text
            accessibilityRole="header"
            onLayout={(e) => {
              titleHeight.value = e.nativeEvent.layout.height;
            }}
            style={[styles.largeTitle, { color: m?.onSurface ?? c.foreground }]}
          >
            {screenTitle}
          </Text>
        ) : null}
        {title ? <Text style={[styles.section, { color: muted }]}>{title}</Text> : null}
        <View style={[styles.card, { backgroundColor: c.card }]}>
          {data.map((item, index) => (
            <Row
              key={keyExtractor(item)}
              item={item}
              index={index}
              count={data.length}
              start={leading[0]}
              end={end[0]}
              actions={actions}
              onMove={onMove}
              onDelete={onDelete}
              deleteLabel={deleteLabel}
              editing={editing}
              label={rowLabel?.(item)}
            >
              {renderRow(item)}
            </Row>
          ))}
        </View>
        {footer ? <Text style={[styles.footer, { color: muted }]}>{footer}</Text> : null}
      </Animated.ScrollView>
    </View>
  );
}

type ScreenBarProps = {
  title: string;
  action?: { label: string; onPress: () => void };
  offset: SharedValue<number>;
  titleHeight: SharedValue<number>;
};

function ScreenBar({ title, action, offset, titleHeight }: ScreenBarProps) {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const m = useMaterial();
  const titleStyle = useBarTitleStyle(offset, titleHeight);
  const ink = m?.onSurface ?? c.foreground;
  const primary = m?.primary ?? c.primary;
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: c.background, zIndex: 1 }}>
      <ScrollFill offset={offset} from={titleHeight} color={inkTint(ink)} />
      <View style={styles.bar}>
        {/* The large title in the list is the screen's heading; this copy only shows once it has scrolled away. */}
        <Animated.Text
          importantForAccessibility="no-hide-descendants"
          numberOfLines={1}
          style={[styles.barTitle, { color: ink }, titleStyle]}
        >
          {title}
        </Animated.Text>
        {action ? (
          <Pressable
            accessibilityRole="button"
            onPress={action.onPress}
            android_ripple={{ color: `${primary.slice(0, 7)}1F`, borderless: true, radius: 32 }}
            style={styles.textButton}
          >
            <Text style={[styles.textButtonLabel, { color: primary }]}>{action.label}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

type RowProps<T> = {
  item: T;
  index: number;
  count: number;
  start?: SwipeAction<T>;
  end?: SwipeAction<T>;
  actions: SwipeAction<T>[];
  onMove?: (from: number, to: number) => void;
  onDelete?: (item: T) => void;
  deleteLabel: string;
  editing: boolean;
  label?: string;
  children: ReactElement;
};

function Row<T>({ item, index, count, start, end, actions, onMove, onDelete, deleteLabel, editing, label, children }: RowProps<T>) {
  const c = useThemeColors();
  const m = useMaterial();
  const [menuAt, setMenuAt] = useState<"row" | "button" | null>(null);
  const width = useSharedValue(0);
  const x = useSharedValue(0);
  // 1 while a release would run the leading action, -1 the trailing one.
  const armed = useSharedValue(0);

  const hasStart = Boolean(start) && !editing;
  const hasEnd = Boolean(end) && !editing;
  const startOut = Boolean(start?.destructive);
  const endOut = Boolean(end?.destructive);

  const run = (side: number) => {
    const action = side > 0 ? start : end;
    action?.onPress(item);
    // A destructive action the screen didn't remove the row for brings the row back.
    if (!action?.destructive) return;
    setTimeout(() => {
      x.value = withSpring(0, SETTLE);
    }, 400);
  };

  const pan = usePanGesture({
    enabled: hasStart || hasEnd,
    activeOffsetX: [-12, 12],
    failOffsetY: [-10, 10],
    onUpdate: (e) => {
      "worklet";
      const w = width.value;
      const allowed = e.translationX > 0 ? hasStart : hasEnd;
      x.value = allowed ? Math.max(-w, Math.min(w, e.translationX)) : rubberband(e.translationX, 48);
      const now = allowed && Math.abs(x.value) > w * COMMIT ? Math.sign(x.value) : 0;
      if (now !== armed.value) {
        armed.value = now;
        scheduleOnRN(tick);
      }
    },
    onDeactivate: (e) => {
      "worklet";
      const w = width.value;
      const flung = Math.abs(e.velocityX) > 1200 && Math.sign(e.velocityX) === Math.sign(x.value) && Math.abs(x.value) > 32;
      const side = armed.value !== 0 ? armed.value : flung && (x.value > 0 ? hasStart : hasEnd) ? Math.sign(x.value) : 0;
      armed.value = 0;
      if (side === 0) {
        x.value = withSpring(0, { ...SETTLE, velocity: e.velocityX });
      } else if (side > 0 ? startOut : endOut) {
        x.value = withTiming(side * w, { duration: 180 }, (done) => {
          if (done) scheduleOnRN(run, side);
        });
      } else {
        x.value = withSpring(0, { ...SETTLE, velocity: e.velocityX });
        scheduleOnRN(run, side);
      }
    },
  });

  const menu: AnchoredMenuItem[] = [
    ...actions.filter((a) => !a.destructive).map((a) => menuItem(a, item)),
    ...(onMove && index > 0 ? [{ label: "Move up", icon: "arrow.up" as const, onPress: () => onMove(index, index - 1) }] : []),
    // Positions count before the row is removed, as on iOS: moving down one lands before index + 2.
    ...(onMove && index < count - 1
      ? [{ label: "Move down", icon: "arrow.down" as const, onPress: () => onMove(index, index + 2) }]
      : []),
    ...actions.filter((a) => a.destructive).map((a) => menuItem(a, item)),
  ];
  const swiped = (hasStart ? 1 : 0) + (hasEnd ? 1 : 0);
  const overflow = menu.length > swiped;

  const hold = useLongPressGesture({
    enabled: menu.length > 0,
    minDuration: 450,
    runOnJS: true,
    onActivate: () => {
      Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Long_Press).catch(() => {});
      setMenuAt("row");
    },
  });
  const gesture = useCompetingGestures(pan, hold);

  const front = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const leadingShown = useAnimatedStyle(() => ({ opacity: x.value > 0 ? 1 : 0 }));
  const trailingShown = useAnimatedStyle(() => ({ opacity: x.value < 0 ? 1 : 0 }));
  const leadingIcon = useAnimatedStyle(() => ({ transform: [{ scale: withSpring(armed.value === 1 ? 1.2 : 1, SETTLE) }] }));
  const trailingIcon = useAnimatedStyle(() => ({ transform: [{ scale: withSpring(armed.value === -1 ? 1.2 : 1, SETTLE) }] }));

  const ink = m?.onSurfaceVariant ?? c.mutedForeground;
  return (
    <Animated.View
      layout={LinearTransition.duration(tempo.press)}
      style={index > 0 ? { borderTopWidth: hairline, borderColor: c.border } : undefined}
    >
      <View
        accessible
        accessibilityLabel={label}
        accessibilityActions={menu.map((a) => ({ name: a.label, label: a.label }))}
        onAccessibilityAction={(e) => menu.find((a) => a.label === e.nativeEvent.actionName)?.onPress()}
        onLayout={(e) => {
          width.value = e.nativeEvent.layout.width;
        }}
      >
        {start && hasStart ? (
          <Behind action={start} side="leading" shown={leadingShown} icon={leadingIcon} />
        ) : null}
        {end && hasEnd ? <Behind action={end} side="trailing" shown={trailingShown} icon={trailingIcon} /> : null}
        <GestureDetector gesture={gesture}>
          <Animated.View
            style={[styles.front, { backgroundColor: c.card, paddingRight: overflow ? 0 : space.inset }, front]}
          >
            {editing && onDelete ? (
              <Pressable
                accessibilityLabel={deleteLabel}
                onPress={() => onDelete(item)}
                android_ripple={{ color: `${ink.slice(0, 7)}29`, borderless: true, radius: 24 }}
                style={styles.iconButton}
              >
                <SymbolView {...symbolProps("minus.circle.fill")} size={24} tintColor={m?.error ?? c.destructive} />
              </Pressable>
            ) : null}
            <View style={{ flex: 1 }}>{children}</View>
            {overflow ? (
              <Pressable
                accessibilityLabel="More options"
                onPress={() => setMenuAt("button")}
                android_ripple={{ color: `${ink.slice(0, 7)}29`, borderless: true, radius: 24 }}
                style={styles.iconButton}
              >
                <SymbolView {...symbolProps("ellipsis", { android: "more_vert" })} size={24} tintColor={ink} />
                <AnchoredMenu open={menuAt === "button"} onClose={() => setMenuAt(null)} items={menu} />
              </Pressable>
            ) : null}
          </Animated.View>
        </GestureDetector>
        <AnchoredMenu open={menuAt === "row"} onClose={() => setMenuAt(null)} items={menu} />
      </View>
    </Animated.View>
  );
}

function menuItem<T>(action: SwipeAction<T>, item: T): AnchoredMenuItem {
  return {
    label: action.label,
    icon: action.systemImage as SFSymbol | undefined,
    destructive: action.destructive,
    onPress: () => action.onPress(item),
  };
}

type BehindProps<T> = {
  action: SwipeAction<T>;
  side: "leading" | "trailing";
  shown: ReturnType<typeof useAnimatedStyle>;
  icon: ReturnType<typeof useAnimatedStyle>;
};

/** What the row uncovers as it slides: the action's color, symbol and name at the edge it slides from. */
function Behind<T>({ action, side, shown, icon }: BehindProps<T>) {
  const c = useThemeColors();
  const m = useMaterial();
  const colors = action.tint
    ? { fill: action.tint, ink: "#FFFFFF" }
    : action.destructive
      ? { fill: m?.error ?? c.destructive, ink: m?.onError ?? c.destructiveForeground }
      : { fill: m?.secondaryContainer ?? c.muted, ink: m?.onSecondaryContainer ?? c.foreground };
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        styles.behind,
        { backgroundColor: colors.fill, flexDirection: side === "leading" ? "row" : "row-reverse" },
        shown,
      ]}
    >
      {action.systemImage ? (
        <Animated.View style={icon}>
          <SymbolView {...symbolProps(action.systemImage as SFSymbol)} size={24} tintColor={colors.ink} />
        </Animated.View>
      ) : null}
      <Text style={[styles.behindLabel, { color: colors.ink }]}>{action.label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.inset, paddingBottom: space.group },
  bar: { height: 64, flexDirection: "row", alignItems: "center", paddingLeft: space.inset, paddingRight: space.inline },
  barTitle: { flex: 1, fontSize: 22, lineHeight: 28 },
  textButton: { minHeight: 48, minWidth: 48, paddingHorizontal: space.item, alignItems: "center", justifyContent: "center" },
  textButtonLabel: { fontSize: 14, lineHeight: 20, fontWeight: "500" },
  largeTitle: { fontSize: 28, lineHeight: 36, fontWeight: "500", paddingTop: space.inline, paddingBottom: space.item },
  section: { fontSize: 14, lineHeight: 20, fontWeight: "500", marginBottom: space.stack, marginLeft: space.inset },
  footer: { fontSize: 13, lineHeight: 18, marginTop: space.stack, marginHorizontal: space.inset },
  card: { borderRadius: radius.card, overflow: "hidden" },
  front: { flexDirection: "row", alignItems: "center", minHeight: 56, paddingLeft: space.inset, paddingVertical: space.stack },
  iconButton: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  behind: { alignItems: "center", gap: space.stack, paddingHorizontal: space.margin },
  behindLabel: { fontSize: 14, lineHeight: 20, fontWeight: "500" },
});
