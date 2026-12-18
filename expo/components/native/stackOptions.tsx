import type { NativeStackNavigationOptions } from "expo-router/native-stack";

/** Spread into every `<Stack screenOptions>`; iOS and web keep the native header, so this is empty here. */
export const platformStackOptions: NativeStackNavigationOptions = {};
