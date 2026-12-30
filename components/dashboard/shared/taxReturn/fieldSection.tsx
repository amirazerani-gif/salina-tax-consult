/**
 * One section of the return, collapsible because the form has over a hundred
 * inputs. Fields with periods show current and previous side by side.
 */
import { createFormFields } from "@/components/dashboard/shared/formFields";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import type { TaxField, TaxForm } from "@/hooks/resources/prod/Tax.r";
import { PRESSED_OPACITY, useTheme } from "@/theme";
import React from "react";
import { Pressable, View, type KeyboardTypeOptions } from "react-native";
import type { TaxValues } from "./values";

const F = createFormFields<TaxValues>();

const KEYBOARDS: Record<string, KeyboardTypeOptions> = {
  money: "numbers-and-punctuation", // losses are negative
  count: "number-pad",
  email: "email-address",
  phone: "phone-pad",
};
const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];
const PERIOD_LABELS: Record<string, string> = {
  current: "Current period",
  previous: "Previous period",
};

function FieldInput({ field, name, label, editable }: {
  field: TaxField;
  name: string;
  label?: string;
  editable: boolean;
}) {
  if (field.kind === "yes_no" || field.kind === "choice") {
    // The kit's Select shows the chosen label; read-only is handled by the parent View.
    return <F.Select name={name} label={label} options={field.options ?? YES_NO} />;
  }
  return (
    <F.Input
      name={name}
      label={label}
      disabled={!editable}
      editable={editable}
      keyboardType={KEYBOARDS[field.kind]}
      autoCapitalize={field.kind === "email" ? "none" : undefined}
    />
  );
}

export function FieldSection({ section, periods, open, onToggle, editable }: {
  section: TaxForm["sections"][number];
  periods: string[];
  open: boolean;
  onToggle: () => void;
  editable: boolean;
}) {
  const { theme, spacing } = useTheme();
  return (
    <Card padding={0}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.sm,
          padding: spacing.md,
          opacity: pressed ? PRESSED_OPACITY : 1,
        })}
      >
        <Text semibold style={{ flex: 1 }}>
          {section.title}
        </Text>
        <Icon name={open ? "chevron-up" : "chevron-down"} size={22} color={theme.textSecondary} />
      </Pressable>
      {open ? (
        <View
          pointerEvents={editable ? "auto" : "none"}
          style={{ gap: spacing.md, padding: spacing.md, paddingTop: 0 }}
        >
          {section.description ? (
            <Text size="sm" dim>
              {section.description}
            </Text>
          ) : null}
          {section.groups.map((group, i) => (
            <View key={group.title ?? i} style={{ gap: spacing.md }}>
              {group.title ? (
                <Text size="sm" semibold dim>
                  {group.title}
                </Text>
              ) : null}
              {group.fields.map((field) => (
                <View key={field.key} style={{ gap: spacing.xs }}>
                  <Text size="sm">
                    {field.number ? `${field.number}. ` : ""}
                    {field.label}
                    {field.required ? "" : " (optional)"}
                  </Text>
                  {section.periods ? (
                    <View style={{ flexDirection: "row", gap: spacing.sm }}>
                      {periods.map((p) => (
                        <View key={p} style={{ flex: 1 }}>
                          <FieldInput
                            field={field}
                            name={`${field.key}.${p}`}
                            label={PERIOD_LABELS[p] ?? p}
                            editable={editable}
                          />
                        </View>
                      ))}
                    </View>
                  ) : (
                    <FieldInput field={field} name={field.key} editable={editable} />
                  )}
                </View>
              ))}
            </View>
          ))}
        </View>
      ) : null}
    </Card>
  );
}
