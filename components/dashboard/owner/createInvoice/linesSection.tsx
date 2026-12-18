/**
 * components/dashboard/owner/createInvoice/linesSection.tsx
 * The "Lines" part of the form: one LineItem per line (a react-hook-form field
 * array), "Add line", and a running estimate of net, VAT and total under them
 * ("Totals are recalculated when you save"). A form-level error such as "Add
 * at least one line" shows under the list.
 */
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import type { InvoiceFormOptions } from "@/hooks/resources/prod/owner/Invoices.r";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { View } from "react-native";
import { LineItem } from "./lineItem";
import { emptyLine, estimateTotals, type InvoiceFormValues } from "./schema";

export function LinesSection({ options }: { options: InvoiceFormOptions }) {
  const { theme, spacing } = useTheme();
  const { control, formState } = useFormContext<InvoiceFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "lines" });
  const lines = useWatch({ control, name: "lines" });
  const currency = useWatch({ control, name: "currency" });

  const rates = Object.fromEntries(options.vatCategories.map((c) => [c.value, c.rate]));
  const totals = estimateTotals(lines ?? [], rates);
  const listError =
    formState.errors.lines?.root?.message ?? formState.errors.lines?.message;

  return (
    <View style={{ gap: spacing.md }}>
      <Text family="heading" size="lg" semibold accessibilityRole="header">
        Lines
      </Text>

      {fields.map((field, index) => (
        <LineItem
          key={field.id}
          index={index}
          options={options}
          net={totals.lineNet[index] ?? 0}
          canRemove={fields.length > 1}
          onRemove={() => remove(index)}
        />
      ))}

      {listError ? (
        <Text size="sm" style={{ color: theme.error }}>
          {listError}
        </Text>
      ) : null}

      <View style={{ flexDirection: "row" }}>
        <Button
          title="Add line"
          leftIcon="add"
          variant="outline"
          fullWidth={false}
          onPress={() => append(emptyLine())}
        />
      </View>

      <View style={{ gap: spacing.xs }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text size="sm" dim>
            Net
          </Text>
          <Text size="sm">{formatMoney(totals.net, currency)}</Text>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text size="sm" dim>
            VAT
          </Text>
          <Text size="sm">{formatMoney(totals.vat, currency)}</Text>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text size="sm" semibold>
            Total
          </Text>
          <Text size="sm" semibold>
            {formatMoney(totals.total, currency)}
          </Text>
        </View>
        <Text size="xs" dim>
          Totals are recalculated when you save.
        </Text>
      </View>
    </View>
  );
}
