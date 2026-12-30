/**
 * components/dashboard/shared/vat/calculationRow.tsx
 * One calculation in the list: its name and reference, the period, a Draft or
 * Finalised badge, and the line count, output VAT, recoverable VAT and net
 * VAT. Opens the calculation.
 */
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { VatListItem } from "@/hooks/resources/prod/Vat.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatNumber } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text size="xs" dim>
        {label}
      </Text>
      <Text size="sm" semibold>
        {value}
      </Text>
    </View>
  );
}

export function CalculationRow({ item }: { item: VatListItem }) {
  const { spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        router.push({
          pathname: dashboardPath("vatCalculation/[id]"),
          params: { id: item.id },
        })
      }
    >
      <Card padding={spacing.md} style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text semibold>{item.title}</Text>
            <Text size="xs" dim>
              {item.reference} · {item.period}
            </Text>
          </View>
          {item.attention > 0 ? (
            <Badge label={`${item.attention} to check`} tone="warning" />
          ) : null}
          <Badge
            label={item.is_draft ? "Draft" : "Finalised"}
            tone={item.is_draft ? "warning" : "success"}
          />
        </View>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <Figure label="Lines" value={formatNumber(item.lines, 0)} />
          <Figure label="Output VAT" value={formatNumber(item.output_vat)} />
          <Figure label="Recoverable" value={formatNumber(item.recoverable_vat)} />
          <Figure label="Net VAT (AED)" value={formatNumber(item.net_vat)} />
        </View>
      </Card>
    </Pressable>
  );
}
