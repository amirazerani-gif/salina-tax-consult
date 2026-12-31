import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { CustomerDetail } from "@/hooks/resources/prod/ProviderCustomers.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatDate, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";

type Row = CustomerDetail["invoices"][number];

export function invoiceTone(invoice: { status: Row["status"]; payment_status: Row["payment_status"] }) {
  if (invoice.status === "cancelled" || invoice.payment_status === "overdue") return "error" as const;
  if (invoice.payment_status === "paid") return "success" as const;
  return "warning" as const;
}

/** `received`: the customer's side, which names the provider and opens its own route. */
export function InvoiceRow({ invoice, received }: { invoice: Row & { provider?: string }; received?: boolean }) {
  const { spacing } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: dashboardPath(received ? "providerInvoice/[id]" : "invoice/[id]"), params: { id: invoice.id } })}>
      <Card padding={spacing.md} style={{ gap: spacing.xs }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.sm }}>
          <Text semibold style={{ flex: 1 }}>{invoice.number ?? "Draft"}</Text>
          <Text semibold>{formatMoney(invoice.total, invoice.currency)}</Text>
        </View>
        <Text size="sm" dim>{received ? invoice.provider : invoice.customer}</Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Badge label={invoice.status_label} tone={invoiceTone(invoice)} />
          <Text size="xs" dim>
            {invoice.due_date ? `Due ${formatDate(invoice.due_date)} · ` : ""}Balance {formatMoney(invoice.balance, invoice.currency)}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
}
