import { Asset } from "expo-asset";
import { File } from "expo-file-system";
import { Platform } from "react-native";

/** A local `file://` URI (camera, picker, a file the app saved) or a bundled `require()` image. */
export type PhotoSource = string | number;

async function toFile(photo: PhotoSource): Promise<File> {
  if (typeof photo === "string") return new File(photo);
  const asset = await Asset.fromModule(photo).downloadAsync();
  return new File(asset.localUri ?? asset.uri);
}

/**
 * Opens local photos in the system viewer (QuickLook) at `index`: pinch and double-tap zoom, swipe between photos,
 * share, swipe down to close. Resolves false when it cannot show them (web, remote URLs, a missing file).
 */
export async function previewPhotos(photos: readonly PhotoSource[], index = 0): Promise<boolean> {
  if (Platform.OS === "web" || photos.length === 0) return false;
  try {
    const files = await Promise.all(photos.map(toFile));
    // Android's viewer takes one file.
    const shown = Platform.OS === "ios" ? files : [files[index] ?? files[0]];
    if (!(await File.canPreview(shown))) return false;
    await File.preview(shown, { initialIndex: Platform.OS === "ios" ? index : 0 });
    return true;
  } catch {
    return false;
  }
}

