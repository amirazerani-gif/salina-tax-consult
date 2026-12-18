/**
 * components/dashboard/owner/invoiceDetails/totalsSection.tsx
 * The VAT summary (taxable amount and tax per VAT category) and the totals:
 * net, VAT and gross in the document's currency.
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { Invoice } from "@/hooks/resources/prod/owner/Invoices.r";
import { formatMoney, formatNumber } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Text size="sm" semibold={strong} dim={!strong}>
        {label}
      </Text>
      <Text size="sm" semibold={strong}>
        {value}
      </Text>
    </View>
  );
}

export function TotalsSection({ invoice }: { invoice: Invoice }) {
  const { theme, spacing } = useTheme();
  const c = invoice.currency;

  return (
    <Card padding={spacing.lg} style={{ gap: spacing.md }}>
      <View style={{ gap: spacing.sm }}>
        <Text semibold>VAT summary</Text>
        {invoice.tax_subtotals.map((t, i) => (
          <View
            key={i}
            style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}
          >
            <Text size="sm" style={{ flex: 1 }}>
              {t.vat_category_label}
            </Text>
            <Text size="sm" dim>
              {formatNumber(t.taxable_amount)}
            </Text>
            <Text size="sm" style={{ minWidth: 64, textAlign: "right" }}>
              {formatNumber(t.tax_amount)}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ height: 1, backgroundColor: theme.border }} />

      <View style={{ gap: spacing.xs }}>
        <Row label="Net" value={formatMoney(invoice.net_total, c)} />
        <Row label="VAT" value={formatMoney(invoice.tax_total, c)} />
        <Row label="Total" value={formatMoney(invoice.gross_total, c)} strong />
      </View>
    </Card>
  );
}
