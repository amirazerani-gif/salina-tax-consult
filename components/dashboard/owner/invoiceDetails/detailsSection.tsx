/**
 * components/dashboard/owner/invoiceDetails/detailsSection.tsx
 * The document's key fields in a two-column grid: issue date, supply date,
 * due date, currency, purchase order, buyer reference and, on a credit note,
 * the reason for the credit.
 */
import { Card } from "@/components/ui/card";
import type { Invoice } from "@/hooks/resources/prod/owner/Invoices.r";
import { formatDate } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";
import { LabelValue } from "./labelValue";

export function DetailsSection({ invoice }: { invoice: Invoice }) {
  const { spacing } = useTheme();
  const cells = [
    { label: "Issue date", value: formatDate(invoice.issue_date) },
    { label: "Date of supply", value: formatDate(invoice.supply_date) },
    { label: "Due date", value: formatDate(invoice.due_date) },
    { label: "Currency", value: invoice.currency },
    { label: "Purchase order", value: invoice.purchase_order_reference },
    { label: "Buyer reference", value: invoice.buyer_reference },
    ...(invoice.credit_reason
      ? [{ label: "Reason for credit", value: invoice.credit_reason }]
      : []),
  ];

  return (
    <Card padding={spacing.lg}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: spacing.md }}>
        {cells.map((c) => (
          <View key={c.label} style={{ width: "50%", paddingRight: spacing.sm }}>
            <LabelValue label={c.label} value={c.value} />
          </View>
        ))}
      </View>
    </Card>
  );
}
