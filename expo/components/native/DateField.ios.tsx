import { DatePicker } from "@expo/ui/swift-ui";

import { NativeHost } from "./NativeHost";
import type { DateFieldProps } from "./types";

export function DateField({
  label,
  value,
  onChange,
  mode = "date",
}: DateFieldProps) {
  return (
    <NativeHost matchContents={{ vertical: true }} style={{ width: "100%" }}>
      <DatePicker
        title={label}
        selection={value}
        displayedComponents={[mode === "time" ? "hourAndMinute" : "date"]}
        onDateChange={onChange}
      />
    </NativeHost>
  );
}
