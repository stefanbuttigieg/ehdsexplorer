import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { innerRadius, radius } from "@/lib/theme";
import { cn } from "@/lib/utils";

import type { SegmentedControlProps } from "./types";

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <View
      className="flex-row rounded-control bg-muted p-0.5"
      accessibilityRole="tablist"
    >
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            // react-native-web ignores hitSlop: the press area is at least 44 px tall and the negative margin keeps the track its own height.
            style={{ minHeight: 44, marginVertical: -9, paddingVertical: 9 }}
            className="flex-1 justify-center"
          >
            <View
              style={{ borderRadius: innerRadius(radius.control, 2) }}
              className={cn(
                "grow items-center px-2 py-1.5",
                selected && "bg-card shadow-sm",
              )}
            >
              <Text
                className={cn(
                  "text-[13px]",
                  selected ? "font-semibold text-foreground" : "text-foreground",
                )}
              >
                {o.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
