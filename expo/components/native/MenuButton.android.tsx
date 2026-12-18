import {
  Box,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuPopup,
  Icon,
  Spacer,
  Text,
  TextButton,
} from "@expo/ui/jetpack-compose";
import { height, width } from "@expo/ui/jetpack-compose/modifiers";
import { Fragment, useState } from "react";

import { useMaterial } from "@/lib/material";
import { materialSymbol } from "@/lib/symbols";

import { NativeHost } from "./NativeHost";
import type { MenuButtonProps } from "./types";
import { useMaterialIcon } from "./useMaterialIcon";

// A clipped popup drops the status bar offset, so an edge-to-edge menu near the bottom detaches from its button.
const POPUP = { clippingEnabled: false };
const GROUP_GAP = 2;

type Action = MenuButtonProps["actions"][number];

/** Destructive actions at the end of the list go in a group of their own. */
function grouped(actions: Action[]): Action[][] {
  let cut = actions.length;
  while (cut > 0 && actions[cut - 1]?.destructive) cut--;
  return cut === 0 || cut === actions.length ? [actions] : [actions.slice(0, cut), actions.slice(cut)];
}

/** A Material text button that opens a Material 3 Expressive menu anchored to it. */
export function MenuButton({ label, systemImage, actions }: MenuButtonProps) {
  const m = useMaterial();
  const [open, setOpen] = useState(false);
  const icon = useMaterialIcon(systemImage ? materialSymbol(systemImage) : undefined, 18);
  const groups = grouped(actions);
  return (
    <NativeHost matchContents>
      <Box>
        <TextButton onClick={() => setOpen(true)}>
          {icon ? <Icon source={icon} size={18} /> : null}
          {icon ? <Spacer modifiers={[width(8)]} /> : null}
          <Text>{label}</Text>
        </TextButton>
        <DropdownMenuPopup expanded={open} onDismissRequest={() => setOpen(false)} properties={POPUP}>
          {groups.map((group, g) => (
            <Fragment key={g}>
              {g > 0 ? <Spacer modifiers={[height(GROUP_GAP)]} /> : null}
              <DropdownMenuGroup shapes={{ index: g, count: groups.length }}>
                {group.map((a, i) => (
                  <DropdownMenuItem
                    key={a.label}
                    shape={{ index: i, count: group.length }}
                    elementColors={a.destructive && m ? { textColor: m.error } : undefined}
                    onClick={() => {
                      setOpen(false);
                      a.onPress();
                    }}
                  >
                    <DropdownMenuItem.Text>
                      <Text>{a.label}</Text>
                    </DropdownMenuItem.Text>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </Fragment>
          ))}
        </DropdownMenuPopup>
      </Box>
    </NativeHost>
  );
}
