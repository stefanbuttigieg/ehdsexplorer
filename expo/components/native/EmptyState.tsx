import { Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { space, useThemeColors } from "@/lib/theme";

import type { EmptyStateProps } from "./types";

export function EmptyState({ title, description, action }: EmptyStateProps) {
  const c = useThemeColors();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: space.margin, gap: space.stack }}>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: "700", color: c.foreground, textAlign: "center" }}>
        {title}
      </Text>
      {description ? <Text style={{ fontSize: 15, color: c.mutedForeground, textAlign: "center" }}>{description}</Text> : null}
      {action ? (
        <Button className="mt-item" onPress={action.onPress}>
          {action.label}
        </Button>
      ) : null}
    </View>
  );
}
