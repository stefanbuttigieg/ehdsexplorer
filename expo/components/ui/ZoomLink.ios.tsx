import { Link, router, Stack } from "expo-router";
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Pressable, StyleSheet, View, type ViewProps, type ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

import type { ZoomLinkProps, ZoomTargetProps } from "./ZoomLink";

const transparentHeaderOptions = {
  headerShown: true,
  title: "",
  headerTransparent: true,
  headerStyle: { backgroundColor: "transparent" },
  headerBackButtonDisplayMode: "minimal",
  headerBackTitle: "Back",
} as const;

const placementKeys = [
  "flex",
  "flexGrow",
  "flexShrink",
  "flexBasis",
  "alignSelf",
  "width",
  "height",
  "minWidth",
  "maxWidth",
  "minHeight",
  "maxHeight",
  "aspectRatio",
  "margin",
  "marginTop",
  "marginBottom",
  "marginLeft",
  "marginRight",
  "marginHorizontal",
  "marginVertical",
  "marginStart",
  "marginEnd",
  "position",
  "top",
  "bottom",
  "left",
  "right",
  "start",
  "end",
  "zIndex",
] as const;
const outerOnlyKeys = new Set<string>(
  placementKeys.filter(
    (key) =>
      key.startsWith("margin") ||
      ["position", "top", "bottom", "left", "right", "start", "end", "zIndex"].includes(key),
  ),
);

function splitPlacement(style: ViewStyle | null | undefined): { outer: ViewStyle; inner: ViewStyle } {
  const outer: Record<string, unknown> = {};
  const inner: Record<string, unknown> = { ...style };
  for (const key of placementKeys) {
    if (style?.[key] === undefined) continue;
    outer[key] = style[key];
    if (outerOnlyKeys.has(key)) delete inner[key];
  }
  return { outer: outer as ViewStyle, inner: inner as ViewStyle };
}

type MenuCardProps = { onPress?: (event: object) => void; style: ViewStyle; children: ReactNode };

// The touch-and-hold menu cancels React Native's touch about 150 ms into a press (expo/expo#48104), so a
// native tap gesture calls the press handler Link passes in; once the menu shows, UIKit cancels the tap.
function MenuCard({ onPress, style, children }: MenuCardProps) {
  const tap = Gesture.Tap()
    .maxDuration(1000)
    .runOnJS(true)
    .onEnd((_event, success) => {
      if (success) onPress?.({});
    });
  return (
    <GestureDetector gesture={tap}>
      <View collapsable={false} style={style}>
        {children}
      </View>
    </GestureDetector>
  );
}

export function ZoomLink({ href, style, accessibilityLabel, menu, children }: ZoomLinkProps) {
  const { outer, inner } = splitPlacement(StyleSheet.flatten(style));
  // Release builds drop a style array on the zoom's card, so it gets one flat object.
  const zoom = !menu?.length ? (
    <Link href={href} asChild>
      <Link.AppleZoom>
        <Pressable style={inner}>{children}</Pressable>
      </Link.AppleZoom>
    </Link>
  ) : (
    <Link href={href} asChild>
      <Link.Trigger withAppleZoom>
        <MenuCard style={inner}>{children}</MenuCard>
      </Link.Trigger>
      <Link.Preview />
      <Link.Menu>
        {menu.map((action) => (
          <Link.MenuAction
            key={action.title}
            title={action.title}
            icon={action.icon}
            destructive={action.destructive}
            onPress={action.onPress}
          />
        ))}
      </Link.Menu>
    </Link>
  );
  // The zoom's native source view hides the card from VoiceOver, so this view is the card's accessibility element;
  // the zoom views lay out as display: contents, so the card's placement moves out to it.
  return (
    <View
      accessible
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel}
      accessibilityActions={menu?.map((action) => ({ name: action.title, label: action.title }))}
      onAccessibilityAction={(event) =>
        menu?.find((action) => action.title === event.nativeEvent.actionName)?.onPress()
      }
      onAccessibilityTap={() => router.push(href)}
      style={outer}
    >
      {zoom}
    </View>
  );
}

// Release flattens layout-only Views inside a zoom target and their content vanishes, so every
// View element passed in keeps its native view. Views inside other components need collapsable={false}.
function keepViews(children: ReactNode): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement(child) || child.type !== View) return child;
    const view = child as ReactElement<ViewProps>;
    return cloneElement(view, { collapsable: false }, keepViews(view.props.children));
  });
}

export function ZoomTarget({ style, transparentHeader = true, children }: ZoomTargetProps) {
  const { outer, inner } = splitPlacement(StyleSheet.flatten(style));
  return (
    <>
      {transparentHeader ? <Stack.Screen options={transparentHeaderOptions} /> : null}
      {/* The zoom target hides its subtree from VoiceOver too, so this view reads the hero's text as one element. */}
      <View accessible collapsable={false} style={outer}>
        <Link.AppleZoomTarget>
          <View collapsable={false} style={inner}>
            {keepViews(children)}
          </View>
        </Link.AppleZoomTarget>
      </View>
    </>
  );
}
