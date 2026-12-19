/**
 * components/dashboard/shared/invoices/invoiceRow.tsx
 * One document in the invoices list: number (or "Draft"), total, customer,
 * type and issue date, and its status badges: the document status and, once
 * sent, the e-invoicing status. Pressing it opens the document.
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { InvoiceListItem } from "@/hooks/resources/prod/Invoices.r";
import { formatDate, formatMoney } from "@/lib/format";
import { statusTone } from "@/lib/invoiceStatus";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";

export function InvoiceRow({ item }: { item: InvoiceListItem }) {
  const { spacing } = useTheme();
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: dashboardPath("invoiceDetails/[id]"),
          params: { id: item.id },
        })
      }
      accessibilityRole="button"
    >
      <Card padding={spacing.md} style={{ gap: spacing.sm }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            gap: spacing.md,
          }}
        >
          <Text semibold>{item.invoice_number ?? "Draft"}</Text>
          <Text semibold>{formatMoney(item.gross_total, item.currency)}</Text>
        </View>
        <View style={{ gap: 2 }}>
          <Text numberOfLines={1}>{item.customer}</Text>
          <Text size="sm" dim>
            {item.document_type_label} · {formatDate(item.issue_date)}
          </Text>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          <Badge
            label={item.status_label}
            tone={statusTone(item.status, item.status_label)}
          />
          {item.transmission_label ? (
            <Badge
              label={item.transmission_label}
              tone={statusTone(item.transmission_status, item.transmission_label)}
            />
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}
