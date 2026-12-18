import { type AndroidSymbol, unstable_getMaterialSymbolSourceAsync } from "expo-symbols";
import { useEffect, useState } from "react";
import type { ImageSourcePropType } from "react-native";

const drawn = new Map<string, Promise<ImageSourcePropType | null>>();

/**
 * A Material Symbol drawn to an image for Compose's `Icon`, once per name, size and color. An `Icon` given no
 * `tint` recolors it with the surrounding content color, so buttons and chips tone it for their state.
 */
export function useMaterialIcon(name: AndroidSymbol | undefined, size = 24, color = "#000000") {
  const [source, setSource] = useState<ImageSourcePropType | null>(null);
  useEffect(() => {
    if (!name) return setSource(null);
    const key = `${name}:${size}:${color}`;
    let image = drawn.get(key);
    if (!image) {
      image = unstable_getMaterialSymbolSourceAsync(name, size, color).catch(() => null);
      drawn.set(key, image);
    }
    let live = true;
    image.then((s) => live && setSource(s));
    return () => {
      live = false;
    };
  }, [name, size, color]);
  return source;
}
