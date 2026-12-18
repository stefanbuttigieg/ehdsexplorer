import type { NativeTabsProps } from "expo-router/native-tabs";

/** Spread first into every `<NativeTabs>`; iOS and web keep the system tab bar, so this is empty here. */
export function usePlatformTabsOptions(): Partial<NativeTabsProps> {
  return {};
}
