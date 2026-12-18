import { useState } from "react";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";

import type { MenuButtonProps } from "./types";

export function MenuButton({ label, actions }: MenuButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <View className="relative">
      <View className="group px-1 py-1">
        <Text aria-hidden className="font-medium text-primary group-active:opacity-60">
          {label}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => setOpen((o) => !o)}
          // react-native-web ignores hitSlop: this empty Pressable is the press area, at least 44 px and centred on the label, so the label alone sets the layout size.
          style={{
            position: "absolute",
            top: -6,
            bottom: -6,
            left: "50%",
            width: "100%",
            minWidth: 44,
            minHeight: 44,
            transform: [{ translateX: "-50%" }],
          }}
        />
      </View>
      {open ? (
        <View className="absolute right-0 top-9 z-10 min-w-[180px] overflow-hidden rounded-card border border-border bg-card shadow-lg">
          {actions.map((a) => (
            <Pressable
              key={a.label}
              onPress={() => {
                setOpen(false);
                a.onPress();
              }}
              className="min-h-[44px] justify-center border-b border-border px-4 py-3 active:bg-muted"
            >
              <Text className={a.destructive ? "text-destructive" : undefined}>
                {a.label}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
