import { GlassEffectContainer, Host, HStack, Image, Namespace, VStack } from "@expo/ui/swift-ui";
import {
  accessibilityAddTraits,
  accessibilityLabel as axLabel,
  animation,
  Animation,
  frame,
  glassEffect,
  glassEffectId,
} from "@expo/ui/swift-ui/modifiers";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import type { SymbolViewProps } from "expo-symbols";
import { useId, useState } from "react";
import type { SFSymbol } from "sf-symbols-typescript";

import { useReduceMotion } from "@/lib/motion";
import { useAppColorScheme } from "@/lib/theme";

import { CELL, GlassActionsFallback, type GlassActionsProps } from "./GlassActions.shared";

const sf = (name: SymbolViewProps["name"], fallback: SFSymbol): SFSymbol =>
  typeof name === "string" ? name : (name.ios ?? fallback);

// Liquid Glass buds new actions out of the button and reabsorbs them: one Namespace, one id per glass.
export function GlassActions(props: GlassActionsProps) {
  const { actions, icon = "plus", accessibilityLabel = "More actions", direction = "left", color } = props;
  const scheme = useAppColorScheme();
  const reduce = useReduceMotion();
  const ns = useId();
  const [open, setOpen] = useState(false);
  if (!isLiquidGlassAvailable()) return <GlassActionsFallback {...props} />;

  const cell = (id: string, name: SFSymbol, label: string, onPress: () => void) => (
    <Image
      key={id}
      systemName={name}
      size={22}
      color={color}
      onPress={onPress}
      modifiers={[
        frame({ width: CELL, height: CELL }),
        glassEffect({ glass: { variant: "regular", interactive: true }, shape: "circle" }),
        glassEffectId(id, ns),
        axLabel(label),
        accessibilityAddTraits(["isButton"]),
      ]}
    />
  );
  const toggle = cell("toggle", open ? "xmark" : sf(icon, "plus"), open ? "Close" : accessibilityLabel, () => {
    Haptics.selectionAsync();
    setOpen((v) => !v);
  });
  const shown = open
    ? actions.map((a) =>
        cell(a.id, sf(a.icon, "circle"), a.label, () => {
          setOpen(false);
          a.onPress();
        }),
      )
    : [];
  const before = direction === "left" || direction === "up";
  const children = before ? [...shown.reverse(), toggle] : [toggle, ...shown];
  const Stack = direction === "left" || direction === "right" ? HStack : VStack;
  return (
    <Host matchContents colorScheme={scheme}>
      <Namespace id={ns}>
        {/* Container spacing below the stack's keeps the circles apart at rest; they fuse only while moving. */}
        <GlassEffectContainer
          spacing={12}
          modifiers={reduce ? [] : [animation(Animation.spring({ duration: 0.45, bounce: 0.15 }), open)]}
        >
          <Stack spacing={16}>{children}</Stack>
        </GlassEffectContainer>
      </Namespace>
    </Host>
  );
}
