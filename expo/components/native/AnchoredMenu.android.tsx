import { Box, DropdownMenuGroup, DropdownMenuItem, DropdownMenuPopup, Icon, Spacer, Text } from "@expo/ui/jetpack-compose";
import { fillMaxSize, height } from "@expo/ui/jetpack-compose/modifiers";
import type { SFSymbol } from "expo-symbols";
import { Fragment, useState } from "react";
import { StyleSheet } from "react-native";

import { useMaterial } from "@/lib/material";
import { materialSymbol } from "@/lib/symbols";

import type { AnchoredMenuItem, AnchoredMenuProps } from "./AnchoredMenu";
import { NativeHost } from "./NativeHost";
import { useMaterialIcon } from "./useMaterialIcon";

// A clipped popup drops the status bar offset, so an edge-to-edge menu near the bottom detaches from its anchor.
const POPUP = { clippingEnabled: false };

/** Destructive items at the end of the list go in a group of their own. */
function grouped(items: AnchoredMenuItem[]): AnchoredMenuItem[][] {
  let cut = items.length;
  while (cut > 0 && items[cut - 1]?.destructive) cut--;
  return cut === 0 || cut === items.length ? [items] : [items.slice(0, cut), items.slice(cut)];
}

/**
 * A Material 3 Expressive menu anchored to the view it is placed in. The Compose host fills that view and lets
 * touches through; it mounts on the first open, so a list of cards doesn't carry a host per card.
 */
export function AnchoredMenu({ open, onClose, items }: AnchoredMenuProps) {
  const m = useMaterial();
  const [opened, setOpened] = useState(open);
  if (open && !opened) setOpened(true);
  if (!opened) return null;
  const groups = grouped(items);
  return (
    <NativeHost pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Box modifiers={[fillMaxSize()]}>
        <DropdownMenuPopup expanded={open} onDismissRequest={onClose} properties={POPUP}>
          {groups.map((group, g) => (
            <Fragment key={g}>
              {g > 0 ? <Spacer modifiers={[height(2)]} /> : null}
              <DropdownMenuGroup shapes={{ index: g, count: groups.length }}>
                {group.map((item, i) => (
                  <DropdownMenuItem
                    key={item.label}
                    shape={{ index: i, count: group.length }}
                    elementColors={item.destructive && m ? { textColor: m.error, leadingIconColor: m.error } : undefined}
                    onClick={() => {
                      onClose();
                      item.onPress();
                    }}
                  >
                    <DropdownMenuItem.Text>
                      <Text>{item.label}</Text>
                    </DropdownMenuItem.Text>
                    {item.icon ? <ItemIcon sf={item.icon} /> : null}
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

function ItemIcon({ sf }: { sf: SFSymbol }) {
  const source = useMaterialIcon(materialSymbol(sf), 24);
  if (!source) return null;
  return (
    <DropdownMenuItem.LeadingIcon>
      <Icon source={source} size={24} />
    </DropdownMenuItem.LeadingIcon>
  );
}
