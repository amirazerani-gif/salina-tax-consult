/**
 * components/dashboard/owner/createInvoice/lineItem.tsx
 * One line of the invoice form: description, quantity, unit, unit price,
 * discount and VAT category, plus the exemption reason when the chosen VAT
 * category needs one, the line's net amount and a remove button.
 *
 *   index      the line's position in `lines`
 *   net        the line's computed net amount (from estimateTotals)
 *   canRemove  false while it is the only line
 */
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import type { InvoiceFormOptions } from "@/hooks/resources/prod/owner/Invoices.r";
import { formatNumber } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { useWatch } from "react-hook-form";
import { Pressable, View } from "react-native";
import { InputField, SelectField } from "./fields";
import type { InvoiceFormValues } from "./schema";

export function LineItem({
  index,
  options,
  net,
  canRemove,
  onRemove,
}: {
  index: number;
  options: InvoiceFormOptions;
  net: number;
  canRemove: boolean;
  onRemove: () => void;
}) {
  const { theme, spacing } = useTheme();
  const category = useWatch<InvoiceFormValues>({
    name: `lines.${index}.vat_category`,
  }) as string;
  const needsReason = options.vatCategories.find((c) => c.value === category)
    ?.needs_reason;

  return (
    <Card padding={spacing.md} style={{ gap: spacing.md }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text semibold>Line {index + 1}</Text>
        {canRemove ? (
          <Pressable
            onPress={onRemove}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Remove line ${index + 1}`}
          >
            <Icon name="trash-outline" size={18} color={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      <InputField name={`lines.${index}.description`} label="Description" />

      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <InputField
            name={`lines.${index}.quantity`}
            label="Qty"
            keyboardType="decimal-pad"
          />
        </View>
        <View style={{ flex: 1.4 }}>
          <SelectField
            name={`lines.${index}.unit_code`}
            label="Unit"
            options={options.unitCodes}
          />
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <InputField
            name={`lines.${index}.unit_price`}
            label="Unit price"
            keyboardType="decimal-pad"
          />
        </View>
        <View style={{ flex: 1 }}>
          <InputField
            name={`lines.${index}.discount_amount`}
            label="Discount"
            keyboardType="decimal-pad"
            placeholder="0"
          />
        </View>
      </View>

      <SelectField
        name={`lines.${index}.vat_category`}
        label="VAT"
        options={options.vatCategories.map((c) => ({
          value: c.value,
          label: c.label,
        }))}
      />
      {needsReason ? (
        <InputField
          name={`lines.${index}.vat_exemption_reason`}
          label="VAT exemption reason"
        />
      ) : null}

      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text size="sm" dim>
          Net
        </Text>
        <Text size="sm" semibold>
          {formatNumber(net)}
        </Text>
      </View>
    </Card>
  );
}
