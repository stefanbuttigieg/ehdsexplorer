import { BottomSheet, Button, Host, Image, Text, VStack } from "@expo/ui/swift-ui";
import {
  buttonStyle,
  controlSize,
  font,
  foregroundStyle,
  frame,
  multilineTextAlignment,
  padding,
  presentationDragIndicator,
  tint,
} from "@expo/ui/swift-ui/modifiers";
import { StyleSheet } from "react-native";

import { useThemeColors } from "@/lib/theme";

import { type NotificationPrimerProps, usePrimer } from "./primer";

/**
 * The screen before the system notification prompt: one button, "Continue" (Apple allows no second one).
 * Swiping the sheet away is the way out. It opens itself once, at `when`, and never again after an answer.
 */
export function NotificationPrimer({ when, symbol, title, body, onAnswer }: NotificationPrimerProps) {
  const c = useThemeColors();
  const primer = usePrimer({ when, onAnswer });
  return (
    <Host style={styles.host}>
      <BottomSheet isPresented={primer.open} onIsPresentedChange={primer.setOpen} onDismiss={primer.onDismissed} fitToContents>
        <VStack spacing={14} modifiers={[padding({ horizontal: 28, top: 40, bottom: 12 }), presentationDragIndicator("visible")]}>
          <Image systemName={symbol} size={46} color={c.primary} />
          <Text modifiers={[font({ textStyle: "title2", weight: "bold" }), multilineTextAlignment("center")]}>{title}</Text>
          <Text
            modifiers={[
              font({ textStyle: "body" }),
              foregroundStyle({ type: "hierarchical", style: "secondary" }),
              multilineTextAlignment("center"),
              padding({ bottom: 14 }),
            ]}
          >
            {body}
          </Text>
          <Button onPress={primer.onContinue} modifiers={[buttonStyle("borderedProminent"), controlSize("large"), tint(c.primary)]}>
            <Text modifiers={[font({ textStyle: "headline" }), frame({ maxWidth: 10_000 })]}>Continue</Text>
          </Button>
        </VStack>
      </BottomSheet>
    </Host>
  );
}

const styles = StyleSheet.create({
  host: { position: "absolute", width: 1, height: 1 },
});
