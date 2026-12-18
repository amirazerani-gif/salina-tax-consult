/**
 * components/dashboard/owner/invoiceDetails/linesSection.tsx
 * The document's lines as a list: description, quantity and unit price, the
 * VAT category and the line's net amount. A wide table does not fit a phone,
 * so each line is a row.
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { Invoice } from "@/hooks/resources/prod/owner/Invoices.r";
import { formatNumber } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function LinesSection({ invoice }: { invoice: Invoice }) {
  const { theme, spacing } = useTheme();
  const discounted = (v: string) => Number(v) > 0;

  return (
    <Card padding={0} style={{ overflow: "hidden" }}>
      {invoice.lines.map((line, i) => (
        <View
          key={i}
          style={{
            flexDirection: "row",
            gap: spacing.md,
            padding: spacing.md,
            borderTopWidth: i === 0 ? 0 : 1,
            borderTopColor: theme.border,
          }}
        >
          <Text size="sm" dim style={{ width: 18 }}>
            {i + 1}
          </Text>
          <View style={{ flex: 1, gap: 2 }}>
            <Text size="sm" medium>
              {line.description}
            </Text>
            <Text size="xs" dim>
              {formatNumber(line.quantity, 0)} {line.unit_code} ×{" "}
              {formatNumber(line.unit_price)}
              {discounted(line.discount_amount)
                ? ` − ${formatNumber(line.discount_amount)} discount`
                : ""}
            </Text>
            <Text size="xs" dim>
              {line.vat_category_label}
            </Text>
          </View>
          <Text size="sm" medium>
            {formatNumber(line.net_amount)}
          </Text>
        </View>
      ))}
    </Card>
  );
}
