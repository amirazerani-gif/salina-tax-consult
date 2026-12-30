/**
 * components/dashboard/shared/vatCalculation/treatmentBreakdown.tsx
 * "By VAT treatment": for each treatment used, the number of lines, the
 * taxable amount and the VAT, marked sales or purchases. Empty until a file
 * has been imported.
 */
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Text } from "@/components/ui/text";
import type { VatCalculationView } from "@/hooks/resources/prod/Vat.r";
import { formatNumber } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

const NUM = { width: 76, textAlign: "right" } as const;
const COUNT = { width: 40, textAlign: "right" } as const;

export function TreatmentBreakdown({ calc }: { calc: VatCalculationView }) {
  const { theme, spacing } = useTheme();
  const rows = calc.totals.by_treatment;
  const row = {
    flexDirection: "row",
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  } as const;
  return (
    <SectionCard title="By VAT treatment">
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <Text size="xs" dim style={{ flex: 1 }}>
          Treatment
        </Text>
        <Text size="xs" dim style={COUNT}>
          Lines
        </Text>
        <Text size="xs" dim style={NUM}>
          Taxable
        </Text>
        <Text size="xs" dim style={NUM}>
          VAT
        </Text>
      </View>
      {rows.length === 0 ? (
        <Text size="sm" dim>
          Nothing imported yet.
        </Text>
      ) : (
        rows.map((r) => (
          <View key={`${r.kind}-${r.code}`} style={row}>
            <View style={{ flex: 1 }}>
              <Text size="sm">{r.name}</Text>
              <Text size="xs" dim>
                {r.kind === "sales" ? "Sales" : "Purchases"}
              </Text>
            </View>
            <Text size="sm" style={COUNT}>
              {formatNumber(r.lines, 0)}
            </Text>
            <Text size="sm" style={NUM}>
              {formatNumber(r.taxable)}
            </Text>
            <Text size="sm" style={NUM}>
              {formatNumber(r.vat)}
            </Text>
          </View>
        ))
      )}
    </SectionCard>
  );
}
