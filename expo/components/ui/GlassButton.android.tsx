import { Button, FilledTonalButton, Icon, Spacer, Text } from "@expo/ui/jetpack-compose";
import { fillMaxWidth, height, width } from "@expo/ui/jetpack-compose/modifiers";
import { unstable_getMaterialSymbolSourceAsync } from "expo-symbols";
import { useEffect, useState } from "react";
import type { ImageSourcePropType } from "react-native";

import { NativeHost } from "@/components/native";
import { useMaterial } from "@/lib/material";
import { materialSymbol } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

import type { GlassButtonProps } from "./GlassButton";

// Material 3 Expressive: a filled button for the primary action, tonal for the rest, toned from the accent;
// full width, the medium size (56 dp).
export function GlassButton({ label, onPress, prominent, fullWidth, tint, systemImage }: GlassButtonProps) {
  const colors = useThemeColors();
  const m = useMaterial();
  const accent = tint ?? colors.primary;
  const Material = prominent ? Button : FilledTonalButton;
  const content = prominent ? colors.primaryForeground : (m?.onSecondaryContainer ?? colors.foreground);
  const icon = useMaterialIcon(systemImage ? materialSymbol(systemImage) : undefined, String(content));
  return (
    <NativeHost
      matchContents={fullWidth ? { vertical: true } : true}
      seedColor={accent}
      style={fullWidth ? { alignSelf: "stretch" } : undefined}
    >
      <Material
        onClick={onPress}
        colors={prominent ? { containerColor: accent, contentColor: colors.primaryForeground } : undefined}
        modifiers={fullWidth ? [fillMaxWidth(), height(56)] : undefined}
      >
        {icon ? <Icon source={icon} size={20} tint={content} /> : null}
        {icon ? <Spacer modifiers={[width(8)]} /> : null}
        <Text style={fullWidth ? { fontSize: 16 } : undefined}>{label}</Text>
      </Material>
    </NativeHost>
  );
}

// Compose's Icon takes an image, so the Material Symbol is drawn to one once per name and color.
function useMaterialIcon(name: ReturnType<typeof materialSymbol>, color: string) {
  const [source, setSource] = useState<ImageSourcePropType | null>(null);
  useEffect(() => {
    if (!name) return setSource(null);
    let live = true;
    unstable_getMaterialSymbolSourceAsync(name, 20, color)
      .then((s) => live && setSource(s))
      .catch(() => live && setSource(null));
    return () => {
      live = false;
    };
  }, [name, color]);
  return source;
}
