/**
 * components/ui/select.tsx
 * ─────────────────────────────────────────────────────────────
 * A single-choice select: the Dropdown "recipe" from the kit, packaged with
 * the shared Field wrapper so it lines up with Input and TextArea.
 *
 *   <Select
 *     label="Currency"
 *     value={currency}
 *     options={[{ value: "AED", label: "AED" }, …]}
 *     onChange={setCurrency}
 *     error={errors.currency?.message}
 *   />
 *
 * Props   label, hint, error     as every form control
 *         value                  the selected option's value (null = none)
 *         options                { value, label }[]
 *         onChange(value)        called with the picked value
 *         placeholder            shown while nothing is selected
 *         clearable              adds a "None" row that calls onChange(null)
 *         size, disabled
 * The panel is as wide as the field and scrolls past 320px.
 * ─────────────────────────────────────────────────────────────
 */
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { Field, useFieldBox } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { controlMetrics, type ControlSize, useTheme } from "@/theme";
import React from "react";
import { Pressable, View } from "react-native";

export type SelectOption = { value: string; label: string };

export interface SelectProps {
  label?: string;
  hint?: string;
  error?: string;
  value: string | null | undefined;
  options: SelectOption[];
  onChange: (value: string | null) => void;
  placeholder?: string;
  clearable?: boolean;
  size?: ControlSize;
  disabled?: boolean;
}

export function Select({
  label,
  hint,
  error,
  value,
  options,
  onChange,
  placeholder = "Select…",
  clearable,
  size = "md",
  disabled,
}: SelectProps) {
  const { theme } = useTheme();
  const m = controlMetrics(size);
  const box = useFieldBox({ error, focused: false, disabled });
  const selected = options.find((o) => o.value === value);

  return (
    <Field label={label} hint={hint} error={error}>
      <Dropdown
        fullWidth
        panelWidth="trigger"
        disabled={disabled}
        trigger={({ toggle }) => (
          <Pressable
            onPress={toggle}
            disabled={disabled}
            hitSlop={m.hitSlop}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ disabled }}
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
                color: selected ? theme.textPrimary : theme.textTertiary,
              }}
            >
              {selected?.label ?? placeholder}
            </Text>
            <Icon name="chevron-down" size={m.icon} color={theme.textSecondary} />
          </Pressable>
        )}
      >
        <View>
          {clearable && value ? (
            <DropdownItem label="None" onPress={() => onChange(null)} />
          ) : null}
          {options.map((o) => (
            <DropdownItem
              key={o.value}
              label={o.label}
              selected={o.value === value}
              onPress={() => onChange(o.value)}
            />
          ))}
        </View>
      </Dropdown>
    </Field>
  );
}
