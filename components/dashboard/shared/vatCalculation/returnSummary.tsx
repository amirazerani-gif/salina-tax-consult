/**
 * components/dashboard/shared/vatCalculation/returnSummary.tsx
 * "VAT return summary": the FTA return's boxes with amount and VAT, in two
 * groups (sales and other outputs, expenses and other inputs) and the net VAT
 * payable. Box labels come from GET /vat/options; boxes 8 and 11 are the
 * totals of their group.
 */
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Text } from "@/components/ui/text";
import type { VatCalculationView, VatOptions } from "@/hooks/resources/prod/Vat.r";
import { formatNumber } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

type Box = { amount: string; vat: string };
const GROUPS = [
  { title: "VAT on sales and all other outputs", boxes: [1, 2, 3, 4, 5, 6, 7, 8] },
  { title: "VAT on expenses and all other inputs", boxes: [9, 10, 11] },
] as const;

export function ReturnSummary({
  calc,
  options,
}: {
  calc: VatCalculationView;
  options?: VatOptions;
}) {
  const { theme, spacing } = useTheme();
  const boxes = calc.totals.boxes as Record<number, Box | undefined>;
  const labels = (options?.box_labels ?? {}) as Record<number, string | undefined>;
  const label = (n: number) =>
    n === 8 ? "Totals (output)" : n === 11 ? "Totals (input)" : (labels[n] ?? `Box ${n}`);

  return (
    <SectionCard title="VAT return summary">
      {GROUPS.map((g) => (
        <View key={g.title} style={{ gap: spacing.xs }}>
          <Text size="xs" dim semibold style={{ textTransform: "uppercase" }}>
            {g.title}
          </Text>
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            <View style={{ flex: 1 }} />
            <Text size="xs" dim style={{ width: 84, textAlign: "right" }}>
              Amount (AED)
            </Text>
            <Text size="xs" dim style={{ width: 72, textAlign: "right" }}>
              VAT (AED)
            </Text>
          </View>
          {g.boxes.map((n) => {
            const total = n === 8 || n === 11;
            return (
              <View
                key={n}
                style={{
                  flexDirection: "row",
                  gap: spacing.sm,
                  paddingVertical: spacing.xs,
                  borderTopWidth: total ? 1 : 0,
                  borderTopColor: theme.border,
                }}
              >
                <Text size="sm" semibold={total} style={{ flex: 1 }}>
                  {n}. {label(n)}
                </Text>
                <Text size="sm" semibold={total} style={{ width: 84, textAlign: "right" }}>
                  {formatNumber(boxes[n]?.amount ?? 0)}
                </Text>
                <Text size="sm" semibold={total} style={{ width: 72, textAlign: "right" }}>
                  {formatNumber(boxes[n]?.vat ?? 0)}
                </Text>
              </View>
            );
          })}
        </View>
      ))}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          borderTopWidth: 1,
          borderTopColor: theme.border,
          paddingTop: spacing.sm,
        }}
      >
        <Text semibold>Net VAT payable for the period</Text>
        <Text semibold>{formatNumber(calc.totals.net_vat)}</Text>
      </View>
    </SectionCard>
  );
}
