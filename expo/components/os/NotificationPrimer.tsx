import { SymbolView } from "expo-symbols";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

import { type NotificationPrimerProps, usePrimer } from "./primer";

/** Android and web: the same one-button sheet as a modal; Android 13+ asks for POST_NOTIFICATIONS after it. */
export function NotificationPrimer({ when, symbol, title, body, onAnswer }: NotificationPrimerProps) {
  const c = useThemeColors();
  const primer = usePrimer({ when, onAnswer });
  const close = () => {
    primer.setOpen(false);
    primer.onDismissed();
  };
  return (
    <Modal visible={primer.open} transparent animationType="slide" onRequestClose={close}>
      <Pressable style={styles.scrim} onPress={close} accessibilityLabel="Close" />
      <View style={[styles.sheet, { backgroundColor: c.card }]}>
        <SymbolView {...symbolProps(symbol)} size={46} tintColor={c.primary} />
        <Text style={[styles.title, { color: c.foreground }]}>{title}</Text>
        <Text style={[styles.body, { color: c.mutedForeground }]}>{body}</Text>
        <Pressable accessibilityRole="button" onPress={primer.onContinue} style={[styles.button, { backgroundColor: c.primary }]}>
          <Text style={[styles.label, { color: c.primaryForeground }]}>Continue</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1 },
  sheet: { alignItems: "center", gap: space.item, padding: space.group, paddingBottom: space.pause, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  title: { fontSize: 22, fontWeight: "700", textAlign: "center" },
  body: { fontSize: 17, lineHeight: 22, textAlign: "center", marginBottom: space.item },
  button: { alignSelf: "stretch", minHeight: 50, borderRadius: 25, alignItems: "center", justifyContent: "center" },
  label: { fontSize: 17, fontWeight: "600" },
});
