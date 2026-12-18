import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { radius, space, useThemeColors } from "@/lib/theme";

import type { SwipeListProps } from "./types";

/** Quick view's stand-in: the rows carry their actions for assistive tech only; the phones swipe. */
export function SwipeList<T>({ data, keyExtractor, renderRow, rowLabel, onDelete, deleteLabel = "Delete", trailing = [], leading = [], title, footer, screenTitle, screenAction }: SwipeListProps<T>) {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const actions = [...(onDelete ? [{ label: deleteLabel, onPress: onDelete }] : []), ...trailing, ...leading];
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ flex: 1, backgroundColor: c.background }}
      // With `screenTitle` the list draws the top of the screen, so it clears the top inset itself.
      contentContainerStyle={{ padding: space.margin, paddingTop: space.margin + (screenTitle ? insets.top : 0) }}
    >
      {screenTitle ? (
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: space.item }}>
          <Text accessibilityRole="header" style={{ flex: 1, fontSize: 34, lineHeight: 41, fontWeight: "700", color: c.foreground }}>
            {screenTitle}
          </Text>
          {screenAction ? (
            <Pressable accessibilityRole="button" onPress={screenAction.onPress} style={{ minHeight: 44, justifyContent: "center" }} className="active:opacity-60">
              <Text style={{ fontSize: 17, color: c.primary }}>{screenAction.label}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {title ? <Text style={{ fontSize: 13, color: c.mutedForeground, marginBottom: space.stack, marginLeft: space.inset }}>{title.toUpperCase()}</Text> : null}
      <View style={{ backgroundColor: c.card, borderRadius: radius.card, overflow: "hidden" }}>
        {data.map((item, i) => (
          <View
            key={keyExtractor(item)}
            accessible
            accessibilityLabel={rowLabel?.(item)}
            accessibilityActions={actions.map((a) => ({ name: a.label, label: a.label }))}
            onAccessibilityAction={(e) => actions.find((a) => a.label === e.nativeEvent.actionName)?.onPress(item)}
            style={{ paddingHorizontal: space.inset, paddingVertical: space.stack, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderColor: c.border }}
          >
            {renderRow(item)}
          </View>
        ))}
      </View>
      {footer ? <Text style={{ fontSize: 13, color: c.mutedForeground, marginTop: space.stack, marginHorizontal: space.inset }}>{footer}</Text> : null}
    </ScrollView>
  );
}
