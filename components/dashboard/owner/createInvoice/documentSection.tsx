/**
 * components/dashboard/owner/createInvoice/documentSection.tsx
 * The top of the invoice form: the seller (legal entity), the customer, the
 * currency (with an exchange rate when it is not AED), the three dates, the
 * purchase order and buyer reference and, when editing a credit note, the
 * reason for the credit. The select lists come from GET /invoices/form-options.
 */
import { Text } from "@/components/ui/text";
import type { InvoiceFormOptions } from "@/hooks/resources/prod/owner/Invoices.r";
import { useTheme } from "@/theme";
import React from "react";
import { useWatch } from "react-hook-form";
import { View } from "react-native";
import { DateInputField, InputField, SelectField } from "./fields";
import { BASE_CURRENCY, type InvoiceFormValues } from "./schema";

export function DocumentSection({
  options,
  isCreditNote,
}: {
  options: InvoiceFormOptions;
  isCreditNote: boolean;
}) {
  const { spacing } = useTheme();
  const currency = useWatch<InvoiceFormValues, "currency">({ name: "currency" });

  return (
    <View style={{ gap: spacing.md }}>
      <SelectField
        name="legal_entity_id"
        label="Seller (legal entity)"
        placeholder="Select the seller"
        options={options.legalEntities.map((e) => ({
          value: e.id,
          label: `${e.legal_name} (TRN ${e.trn})`,
        }))}
      />
      <SelectField
        name="customer_id"
        label="Customer"
        placeholder="Select…"
        options={options.customers.map((c) => ({
          value: c.id,
          label: `${c.name} (TRN ${c.trn})`,
        }))}
        hint={
          options.customers.length === 0
            ? "No customers yet. Add one under Customers & suppliers."
            : undefined
        }
      />
      <SelectField
        name="currency"
        label="Currency"
        options={options.currencies.map((c) => ({ value: c, label: c }))}
      />
      {currency !== BASE_CURRENCY ? (
        <InputField
          name="exchange_rate"
          label={`Exchange rate (1 ${currency} in ${BASE_CURRENCY})`}
          keyboardType="decimal-pad"
          placeholder="e.g. 3.6725"
        />
      ) : null}

      <DateInputField name="issue_date" label="Issue date" />
      <DateInputField
        name="supply_date"
        label="Date of supply (if different)"
        clearable
      />
      <DateInputField name="due_date" label="Due date" clearable />

      <InputField name="purchase_order_reference" label="Purchase order" />
      <InputField name="buyer_reference" label="Buyer reference" />
      {isCreditNote ? (
        <InputField name="credit_reason" label="Reason for credit" />
      ) : null}
      {currency === BASE_CURRENCY ? null : (
        <Text size="xs" dim>
          Amounts are in {currency}; VAT is also reported in {BASE_CURRENCY}.
        </Text>
      )}
    </View>
  );
}
