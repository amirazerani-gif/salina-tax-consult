/**
 * components/dashboard/shared/vatCalculation/totalsCards.tsx
 * The four headline figures of a calculation in a 2 x 2 grid: output VAT
 * (box 8), recoverable input VAT (box 11), net VAT payable, and
 * non-recoverable VAT.
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { VatCalculationView } from "@/hooks/resources/prod/Vat.r";
import { formatNumber } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

function Tile({ label, value, note }: { label: string; value: string; note?: string }) {
  const { spacing } = useTheme();
  return (
    <Card padding={spacing.md} style={{ flexBasis: "47%", flexGrow: 1, gap: 2 }}>
      <Text size="xs" dim>
        {label}
      </Text>
      <Text family="heading" size="xl">
        {value}
      </Text>
      {note ? (
        <Text size="xs" dim>
          {note}
        </Text>
      ) : null}
    </Card>
  );
}

export function TotalsCards({ calc }: { calc: VatCalculationView }) {
  const { spacing } = useTheme();
  const t = calc.totals;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
      <Tile label="Output VAT (box 8)" value={formatNumber(t.output_vat)} />
      <Tile label="Recoverable input VAT (box 11)" value={formatNumber(t.recoverable_vat)} />
      <Tile label="Net VAT payable" value={formatNumber(t.net_vat)} note="AED" />
      <Tile label="Non-recoverable VAT" value={formatNumber(t.non_recoverable_vat)} />
    </View>
  );
}
