/**
 * components/ui/dateField.tsx
 * ─────────────────────────────────────────────────────────────
 * A date input that opens the platform's native date picker. The value is
 * the API's date string, "YYYY-MM-DD" (or null), never a Date.
 *
 *   <DateField
 *     label="Issue date"
 *     value={issueDate}
 *     onChange={setIssueDate}
 *     error={errors.issue_date?.message}
 *   />
 *
 * Props   label, hint, error     as every form control
 *         value                  "YYYY-MM-DD" or null
 *         onChange(value)        "YYYY-MM-DD", or null when cleared
 *         placeholder            default "Select a date"
 *         clearable              shows a clear button once a date is set
 *         minimumDate, maximumDate   Date limits
 *         size, disabled
 *
 * Android opens the system dialog. iOS opens a bottom sheet (the kit's
 * Modal) with a spinner and Cancel / Done, so nothing changes until Done.
 * ─────────────────────────────────────────────────────────────
 */
import { Button } from "@/components/ui/button";
import { Field, useFieldBox } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Text } from "@/components/ui/text";
import { formatDate, parseDateOnly, toDateOnly } from "@/lib/format";
import { controlMetrics, type ControlSize, useTheme } from "@/theme";
import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerChangeEvent,
} from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import { Platform, Pressable, View } from "react-native";

export interface DateFieldProps {
  label?: string;
  hint?: string;
  error?: string;
  value: string | null | undefined;
  onChange: (value: string | null) => void;
  placeholder?: string;
  clearable?: boolean;
  minimumDate?: Date;
  maximumDate?: Date;
  size?: ControlSize;
  disabled?: boolean;
}

export function DateField({
  label,
  hint,
  error,
  value,
  onChange,
  placeholder = "Select a date",
  clearable,
  minimumDate,
  maximumDate,
  size = "md",
  disabled,
}: DateFieldProps) {
  const { theme, spacing } = useTheme();
  const m = controlMetrics(size);
  const box = useFieldBox({ error, focused: false, disabled });
  const [iosOpen, setIosOpen] = useState(false);
  // The date being picked on iOS, applied only on Done.
  const [draft, setDraft] = useState<Date>(new Date());

  const current = value ? parseDateOnly(value) : new Date();

  const open = () => {
    if (disabled) return;
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: current,
        mode: "date",
        minimumDate,
        maximumDate,
        onValueChange: (_e: DateTimePickerChangeEvent, date: Date) =>
          onChange(toDateOnly(date)),
      });
    } else {
      setDraft(current);
      setIosOpen(true);
    }
  };

  return (
    <Field label={label} hint={hint} error={error}>
      <Pressable
        onPress={open}
        disabled={disabled}
        hitSlop={m.hitSlop}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={[
          box,
          {
            height: m.height,
            alignItems: "center",
            paddingHorizontal: m.paddingX,
            gap: m.gap,
          },
        ]}
      >
        <Text
          size={m.font}
          numberOfLines={1}
          style={{
            flex: 1,
            color: value ? theme.textPrimary : theme.textTertiary,
          }}
        >
          {value ? formatDate(value) : placeholder}
        </Text>
        {clearable && value ? (
          <Pressable
            onPress={() => onChange(null)}
            hitSlop={10}
            accessibilityLabel="Clear date"
          >
            <Icon name="close-circle" size={m.icon} color={theme.textTertiary} />
          </Pressable>
        ) : (
          <Icon
            name="calendar-outline"
            size={m.icon}
            color={theme.textSecondary}
          />
        )}
      </Pressable>

      {Platform.OS === "ios" && (
        <Modal
          visible={iosOpen}
          onClose={() => setIosOpen(false)}
          variant="sheet"
          title={label ?? "Select a date"}
        >
          <View style={{ gap: spacing.md }}>
            <DateTimePicker
              value={draft}
              mode="date"
              display="spinner"
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              onValueChange={(_e: DateTimePickerChangeEvent, date: Date) =>
                setDraft(date)
              }
            />
            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              <View style={{ flex: 1 }}>
                <Button
                  title="Cancel"
                  variant="outline"
                  onPress={() => setIosOpen(false)}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  title="Done"
                  onPress={() => {
                    onChange(toDateOnly(draft));
                    setIosOpen(false);
                  }}
                />
              </View>
            </View>
          </View>
        </Modal>
      )}
    </Field>
  );
}
