/**
 * components/dashboard/owner/billing/entryRow.tsx
 * One document counted in the month: its number (a link to the document),
 * how it was counted ("Included in plan", an extra…), the charge in AED and
 * when it was counted.
 */
import { TextLink } from "@/components/auth/textLink";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { BillingEntry } from "@/hooks/resources/prod/owner/Billing.r";
import { formatDateTime, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";

export function EntryRow({ entry }: { entry: BillingEntry }) {
  const { spacing } = useTheme();
  return (
    <Card padding={spacing.md} style={{ gap: spacing.xs }}>
      <View
        style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}
      >
        <TextLink
          onPress={() =>
            router.push({
              pathname: "/(dashboard)/owner/invoiceDetails/[id]",
              params: { id: entry.subject_id },
            })
          }
        >
          {entry.reference}
        </TextLink>
        <Text size="sm" semibold>
          {entry.unit_price ? formatMoney(entry.unit_price, "AED") : "—"}
        </Text>
      </View>
      <Text size="sm">{entry.allocation_label}</Text>
      <Text size="xs" dim>
        {formatDateTime(entry.occurred_at)}
      </Text>
    </Card>
  );
}
