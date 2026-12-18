import { Button, Menu } from "@expo/ui/swift-ui";
import type { SFSymbol } from "sf-symbols-typescript";

import { NativeHost } from "./NativeHost";
import type { MenuButtonProps } from "./types";

export function MenuButton({ label, systemImage, actions }: MenuButtonProps) {
  return (
    <NativeHost matchContents>
      <Menu label={label} systemImage={systemImage}>
        {actions.map((a) => (
          <Button
            key={a.label}
            label={a.label}
            role={a.destructive ? "destructive" : "default"}
            onPress={a.onPress}
          />
        ))}
      </Menu>
    </NativeHost>
  );
}
