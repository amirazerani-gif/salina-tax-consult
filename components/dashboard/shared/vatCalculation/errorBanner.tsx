/**
 * components/dashboard/shared/vatCalculation/errorBanner.tsx
 * The amber notice the web shows while lines have errors.
 */
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import type { VatCalculationView } from "@/hooks/resources/prod/Vat.r";
import { useTheme } from "@/theme";
import React from "react";

export function ErrorBanner({ calc }: { calc: VatCalculationView }) {
  const { theme, spacing } = useTheme();
  const n = calc.totals.counts.errors;
  if (!n) return null;
  return (
    <Card padding={spacing.md} bg={`${theme.warning}1F`} style={{ flexDirection: "row", gap: spacing.sm }}>
      <Icon name="warning-outline" size={18} color={theme.warning} />
      <Text size="sm" style={{ flex: 1 }}>
        <Text size="sm" semibold>
          {n}
        </Text>
        {n === 1
          ? " line has an error and is left out of the totals until corrected."
          : " lines have errors and are left out of the totals until corrected."}
      </Text>
    </Card>
  );
}
