import { Link, Stack, type Href } from "expo-router";
import type { ComponentProps, ReactNode } from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

export type ZoomLinkMenuAction = {
  title: string;
  icon?: ComponentProps<typeof Link.MenuAction>["icon"];
  destructive?: boolean;
  onPress: () => void;
};

export type ZoomLinkProps = {
  /** The detail screen, pushed in a Stack (never a modal). */
  href: Href;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  /** Touch-and-hold actions: with a peek preview of the detail on iOS, a Material menu on the card on Android. */
  menu?: ZoomLinkMenuAction[];
  children: ReactNode;
};

export type ZoomTargetProps = {
  style?: StyleProp<ViewStyle>;
  /** Shows a transparent header with the back button over the hero. */
  transparentHeader?: boolean;
  children?: ReactNode;
};

const transparentHeaderOptions = {
  headerShown: true,
  title: "",
  headerTransparent: true,
  headerStyle: { backgroundColor: "transparent" },
  headerBackButtonDisplayMode: "minimal",
} as const;

// Web build: a plain push. ZoomLink.ios.tsx grows the detail out of the card; ZoomLink.android.tsx adds the menu.
export function ZoomLink({ href, style, accessibilityLabel, children }: ZoomLinkProps) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityLabel={accessibilityLabel} style={StyleSheet.flatten(style)}>
        {children}
      </Pressable>
    </Link>
  );
}

// The detail screen's hero, the view a ZoomLink card grows into on iOS.
export function ZoomTarget({ style, transparentHeader = true, children }: ZoomTargetProps) {
  return (
    <>
      {transparentHeader ? <Stack.Screen options={transparentHeaderOptions} /> : null}
      <View style={style}>{children}</View>
    </>
  );
}
