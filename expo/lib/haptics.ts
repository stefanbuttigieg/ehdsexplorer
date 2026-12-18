import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

/** A light detent for a scrub step or a value change. Never `selectionAsync` on Android: that is a 50 ms buzz. */
export function tick() {
  if (Platform.OS !== "android") {
    Haptics.selectionAsync().catch(() => {});
    return;
  }
  // Segment_Frequent_Tick needs API 34 and rejects below it.
  Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Segment_Frequent_Tick).catch(() =>
    Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Clock_Tick).catch(() => {}),
  );
}

/** A goal reached, once. */
export function success() {
  if (Platform.OS === "android") {
    Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm).catch(() => {});
    return;
  }
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

/** A light knock: a thrown card landing, an object set down. */
export function impact() {
  if (Platform.OS === "android") {
    // Gesture_End needs API 30 and rejects below it.
    Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Gesture_End).catch(() =>
      Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Context_Click).catch(() => {}),
    );
    return;
  }
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}
