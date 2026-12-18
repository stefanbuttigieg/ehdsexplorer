import * as Haptics from "expo-haptics";
import { Link, Stack } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { AnchoredMenu } from "@/components/native/AnchoredMenu";
import { useMaterial } from "@/lib/material";
import { useThemeColors } from "@/lib/theme";

import type { ZoomLinkProps, ZoomTargetProps } from "./ZoomLink";

const transparentHeaderOptions = {
  headerShown: true,
  title: "",
  headerTransparent: true,
  headerStyle: { backgroundColor: "transparent" },
  headerBackButtonDisplayMode: "minimal",
} as const;

/** A card that pushes its detail, with Material's pressed state and its `menu` on touch and hold. */
export function ZoomLink({ href, style, accessibilityLabel, menu, children }: ZoomLinkProps) {
  const c = useThemeColors();
  const m = useMaterial();
  const [open, setOpen] = useState(false);
  const pressed = useSharedValue(0);
  const layer = useAnimatedStyle(() => ({ opacity: pressed.value }));
  const card = StyleSheet.flatten(style) ?? {};
  const actions = menu?.length ? menu : undefined;
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={accessibilityLabel}
        accessibilityActions={actions?.map((action) => ({ name: action.title, label: action.title }))}
        onAccessibilityAction={(event) => actions?.find((action) => action.title === event.nativeEvent.actionName)?.onPress()}
        onPressIn={() => {
          pressed.value = withTiming(1, { duration: 90 });
        }}
        onPressOut={() => {
          pressed.value = withTiming(0, { duration: 180 });
        }}
        onLongPress={
          actions
            ? () => {
                Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Long_Press).catch(() => {});
                setOpen(true);
              }
            : undefined
        }
        delayLongPress={400}
        style={card}
      >
        {children}
        {/* Material's pressed state layer: 10% of the content color over the card, in the card's shape. */}
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: card.borderRadius, backgroundColor: `${(m?.onSurface ?? c.foreground).slice(0, 7)}1A` },
            layer,
          ]}
        />
        {actions ? (
          <AnchoredMenu
            open={open}
            onClose={() => setOpen(false)}
            items={actions.map((action) => ({
              label: action.title,
              icon: typeof action.icon === "string" ? action.icon : undefined,
              destructive: action.destructive,
              onPress: action.onPress,
            }))}
          />
        ) : null}
      </Pressable>
    </Link>
  );
}

export function ZoomTarget({ style, transparentHeader = true, children }: ZoomTargetProps) {
  return (
    <>
      {transparentHeader ? <Stack.Screen options={transparentHeaderOptions} /> : null}
      <View style={style}>{children}</View>
    </>
  );
}
