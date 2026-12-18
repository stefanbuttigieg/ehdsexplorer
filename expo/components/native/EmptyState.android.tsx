import { Box, Button, Icon, Text as ComposeText } from "@expo/ui/jetpack-compose";
import { background, clip, Shapes, size } from "@expo/ui/jetpack-compose/modifiers";
import { StyleSheet, Text, View } from "react-native";

import { useMaterial } from "@/lib/material";
import { materialSymbol } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

import { NativeHost } from "./NativeHost";
import type { EmptyStateProps } from "./types";
import { useMaterialIcon } from "./useMaterialIcon";

// Material 3 Expressive shapes; each symbol keeps one, so different empty states in an app don't all match.
const SHAPES = [
  Shapes.Material.Cookie9Sided,
  Shapes.Material.Clover4Leaf,
  Shapes.Material.Sunny,
  Shapes.Material.Cookie12Sided,
];

function shapeFor(name: string) {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return SHAPES[sum % SHAPES.length];
}

/** The symbol in an expressive shape on a tonal container, a headline, a line of body and one filled button. */
export function EmptyState({ title, systemImage, description, action }: EmptyStateProps) {
  const c = useThemeColors();
  const m = useMaterial();
  const symbol = systemImage ? materialSymbol(systemImage) : undefined;
  const icon = useMaterialIcon(symbol, 48);
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: space.margin }}>
      {symbol ? (
        <View importantForAccessibility="no-hide-descendants" style={{ marginBottom: 24 }}>
          <NativeHost matchContents>
            <Box
              contentAlignment="center"
              modifiers={[size(96, 96), clip(shapeFor(symbol)), background(m?.primaryContainer ?? c.muted)]}
            >
              {icon ? <Icon source={icon} size={48} tint={m?.onPrimaryContainer ?? c.foreground} /> : null}
            </Box>
          </NativeHost>
        </View>
      ) : null}
      <Text accessibilityRole="header" style={[styles.title, { color: c.foreground }]}>
        {title}
      </Text>
      {description ? (
        <Text style={[styles.description, { color: c.mutedForeground }]}>{description}</Text>
      ) : null}
      {action ? (
        <View style={{ marginTop: 24 }}>
          <NativeHost matchContents>
            <Button onClick={action.onPress} colors={{ containerColor: c.primary, contentColor: c.primaryForeground }}>
              <ComposeText>{action.label}</ComposeText>
            </Button>
          </NativeHost>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, lineHeight: 32, fontWeight: "500", textAlign: "center" },
  description: { marginTop: 8, maxWidth: 360, fontSize: 16, lineHeight: 24, textAlign: "center" },
});
