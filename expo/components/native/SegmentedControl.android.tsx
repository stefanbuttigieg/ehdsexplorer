import { SegmentedButton, SingleChoiceSegmentedButtonRow, Text } from "@expo/ui/jetpack-compose";
import { fillMaxWidth, weight } from "@expo/ui/jetpack-compose/modifiers";

import { NativeHost } from "./NativeHost";
import type { SegmentedControlProps } from "./types";

/** Material 3 single-choice segmented buttons, sharing the row's width equally. */
export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <NativeHost matchContents={{ vertical: true }} style={{ width: "100%" }}>
      <SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
        {options.map((o) => (
          <SegmentedButton
            key={o.value}
            selected={o.value === value}
            onClick={() => o.value !== value && onChange(o.value)}
            modifiers={[weight(1)]}
          >
            <SegmentedButton.Label>
              <Text maxLines={1} overflow="ellipsis">
                {o.label}
              </Text>
            </SegmentedButton.Label>
          </SegmentedButton>
        ))}
      </SingleChoiceSegmentedButtonRow>
    </NativeHost>
  );
}
