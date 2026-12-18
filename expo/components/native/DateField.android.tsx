import {
  AssistChip,
  Box,
  DatePickerDialog,
  Icon,
  Text as ComposeText,
  TimePickerDialog,
} from "@expo/ui/jetpack-compose";
import { semantics } from "@expo/ui/jetpack-compose/modifiers";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useMaterial } from "@/lib/material";
import { useThemeColors } from "@/lib/theme";

import { NativeHost } from "./NativeHost";
import type { DateFieldProps } from "./types";
import { useMaterialIcon } from "./useMaterialIcon";

// Material's date picker works in UTC days; `value` is a local date whose time of day is kept.
const toUtcDay = (d: Date) => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString();
function fromUtcDay(day: Date, keep: Date) {
  const next = new Date(keep);
  next.setFullYear(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate());
  return next;
}

function uses24Hour() {
  const { hourCycle, hour12 } = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions();
  if (hourCycle) return hourCycle === "h23" || hourCycle === "h24";
  if (hour12 !== undefined) return !hour12;
  return new Date(2000, 0, 1, 13).toLocaleTimeString(undefined, { hour: "numeric" }).includes("13");
}

/** The label and a tonal chip holding the value; the chip opens the Material date or time picker dialog. */
export function DateField({ label, value, onChange, mode = "date" }: DateFieldProps) {
  const c = useThemeColors();
  const m = useMaterial();
  const [open, setOpen] = useState(false);
  const time = mode === "time";
  const icon = useMaterialIcon(time ? "schedule" : "calendar_today", 18);
  const shown = time
    ? value.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    : value.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  const close = () => setOpen(false);
  return (
    <View style={styles.row}>
      <Text importantForAccessibility="no" style={[styles.label, { color: c.foreground }]}>
        {label}
      </Text>
      <NativeHost matchContents>
        <Box>
          <AssistChip
            onClick={() => setOpen(true)}
            colors={{
              containerColor: m?.secondaryContainer,
              labelColor: m?.onSecondaryContainer,
              leadingIconContentColor: m?.onSecondaryContainer,
            }}
            border={{ width: 0, color: "transparent" }}
            modifiers={[semantics({ contentDescription: `${label}, ${shown}` })]}
          >
            <AssistChip.Label>
              <ComposeText>{shown}</ComposeText>
            </AssistChip.Label>
            {icon ? (
              <AssistChip.LeadingIcon>
                <Icon source={icon} size={18} />
              </AssistChip.LeadingIcon>
            ) : null}
          </AssistChip>
          {open && time ? (
            <TimePickerDialog
              initialDate={value.toISOString()}
              is24Hour={uses24Hour()}
              onDateSelected={(picked) => {
                close();
                // Only the time of day changes; the day stays the one in `value`.
                const next = new Date(value);
                next.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
                onChange(next);
              }}
              onDismissRequest={close}
            />
          ) : null}
          {open && !time ? (
            <DatePickerDialog
              initialDate={toUtcDay(value)}
              onDateSelected={(picked) => {
                close();
                onChange(fromUtcDay(picked, value));
              }}
              onDismissRequest={close}
            />
          ) : null}
        </Box>
      </NativeHost>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 48 },
  label: { flexShrink: 1, fontSize: 16, lineHeight: 24 },
});
