/**
 * components/dashboard/owner/billing/planHistory.tsx
 * The plans this organization has been on: name, monthly fee and the dates
 * ("2026-12-01 – now" for the current one). Shown after the counted documents.
 */
import { Text } from "@/components/ui/text";
import type { Billing } from "@/hooks/resources/prod/owner/Billing.r";
import { formatDate, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function PlanHistory({ history }: { history: Billing["history"] }) {
  const { spacing } = useTheme();
  if (history.length === 0) return null;
  return (
    <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
      <Text semibold>Plan history</Text>
      {history.map((h) => (
        <Text key={h.id} size="sm" dim>
          {h.plan} · {formatMoney(h.monthly_fee, "AED")}/month ·{" "}
          {formatDate(h.starts_on)} – {h.ends_on ? formatDate(h.ends_on) : "now"}
        </Text>
      ))}
    </View>
  );
}
