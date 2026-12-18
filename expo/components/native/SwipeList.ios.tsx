import { Button, List, NavigationStack, RNHostView, Section, SwipeActions, Text, Toolbar, ToolbarItem } from "@expo/ui/swift-ui";
import {
  background,
  environment,
  font,
  foregroundStyle,
  listRowBackground,
  listRowSeparatorTint,
  listStyle,
  navigationBarTitleDisplayMode,
  navigationTitle,
  scrollContentBackground,
  tint,
} from "@expo/ui/swift-ui/modifiers";
import type { SFSymbol } from "sf-symbols-typescript";
import { View } from "react-native";

import { useThemeColors } from "@/lib/theme";

import { NativeHost } from "./NativeHost";
import type { SwipeAction, SwipeListProps } from "./types";

/**
 * A native inset-grouped List whose rows are React Native content: system swipe actions with full swipe and the
 * collapsing row, edit-mode delete and reorder. It is the screen's scroll view, so give it the screen (flex: 1).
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
  const end: SwipeAction<T>[] = onDelete
    ? [{ label: deleteLabel, systemImage: "trash", destructive: true, onPress: onDelete }, ...trailing]
    : trailing;
  const button = (item: T) => (a: SwipeAction<T>) => (
    <Button
      key={a.label}
      label={a.label}
      systemImage={a.systemImage as SFSymbol | undefined}
      role={a.destructive ? "destructive" : "default"}
      onPress={() => a.onPress(item)}
      // The Host's tint would otherwise paint a destructive button in the app's accent instead of red.
      modifiers={[tint(a.tint ?? (a.destructive ? c.destructive : c.mutedForeground))]}
    />
  );
  const list = (
      <List
        modifiers={[
          listStyle("insetGrouped"),
          scrollContentBackground("hidden"),
          background(c.background),
          environment("editMode", editing ? "active" : "inactive"),
          ...(screenTitle ? [navigationTitle(screenTitle), navigationBarTitleDisplayMode("large")] : []),
        ]}
      >
        <Section
          title={title}
          footer={footer ? <Text modifiers={[font({ size: 13 }), foregroundStyle(c.mutedForeground)]}>{footer}</Text> : undefined}
        >
          <List.ForEach
            data={data}
            keyExtractor={keyExtractor}
            recycling={false}
            onDelete={onDelete ? (indices) => indices.map((i) => data[i]).forEach((item) => item !== undefined && onDelete(item)) : undefined}
            onMove={onMove ? (from, to) => from.forEach((i) => onMove(i, to)) : undefined}
          >
            {({ item }) => (
              <SwipeActions modifiers={[listRowBackground(c.card), listRowSeparatorTint(c.border)]}>
                <RNHostView matchContents={{ vertical: true }}>
                  <View
                    accessible
                    accessibilityLabel={rowLabel?.(item)}
                    accessibilityActions={[...end, ...leading].map((a) => ({ name: a.label, label: a.label }))}
                    onAccessibilityAction={(e) => [...end, ...leading].find((a) => a.label === e.nativeEvent.actionName)?.onPress(item)}
                  >
                    {renderRow(item)}
                  </View>
                </RNHostView>
                {end.length > 0 ? (
                  <SwipeActions.Actions edge="trailing" allowsFullSwipe>
                    {end.map(button(item))}
                  </SwipeActions.Actions>
                ) : null}
                {leading.length > 0 ? (
                  <SwipeActions.Actions edge="leading" allowsFullSwipe>
                    {leading.map(button(item))}
                  </SwipeActions.Actions>
                ) : null}
              </SwipeActions>
            )}
          </List.ForEach>
        </Section>
      </List>
  );
  if (!screenTitle) return <NativeHost style={{ flex: 1 }}>{list}</NativeHost>;
  // The router's large title cannot see a SwiftUI List scroll, so this screen's bar is SwiftUI's own.
  return (
    <NativeHost style={{ flex: 1 }}>
      <NavigationStack>
        <Toolbar>
          {list}
          {screenAction ? (
            <Toolbar.Content>
              <ToolbarItem placement="topBarTrailing">
                <Button label={screenAction.label} onPress={screenAction.onPress} />
              </ToolbarItem>
            </Toolbar.Content>
          ) : null}
        </Toolbar>
      </NavigationStack>
    </NativeHost>
  );
}
