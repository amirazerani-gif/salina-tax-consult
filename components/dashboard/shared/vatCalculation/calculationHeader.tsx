/**
 * components/dashboard/shared/vatCalculation/calculationHeader.tsx
 * The top of a calculation: name, reference and period, a Draft or Finalised
 * badge and the actions. Download workbook is for everyone; Finalise (drafts)
 * and Reopen (finalised) need `can_manage`. Finalising locks the calculation
 * and is refused while lines have errors or are unreviewed (the backend's
 * message is shown).
 */
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useDownloadVatFile,
  useFinalizeVatCalculation,
  useReopenVatCalculation,
  type VatCalculationView,
} from "@/hooks/resources/prod/Vat.r";
import { formatDate } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function CalculationHeader({ calc }: { calc: VatCalculationView }) {
  const { spacing } = useTheme();
  const download = useDownloadVatFile();
  const finalize = useFinalizeVatCalculation();
  const reopen = useReopenVatCalculation();
  const path = { params: { path: { calculation: calc.id } } };

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ gap: spacing.xs }}>
        <Text family="heading" size="xxl" accessibilityRole="header">
          {calc.title}
        </Text>
        <Text size="sm" dim>
          {calc.reference} · {calc.period}
        </Text>
        <View style={{ flexDirection: "row" }}>
          <Badge
            label={calc.is_draft ? "Draft" : `Finalised ${formatDate(calc.finalized_at)}`}
            tone={calc.is_draft ? "warning" : "success"}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" }}>
        <Button
          title="Download VAT workbook"
          leftIcon="download-outline"
          variant="outline"
          fullWidth={false}
          loading={download.isPending}
          onPress={() =>
            download.mutate({ what: "workbook", id: calc.id, name: calc.title })
          }
        />
        {calc.can_manage && calc.is_draft ? (
          <Button
            title="Finalise"
            fullWidth={false}
            loading={finalize.isPending}
            onPress={() =>
              finalize.mutate(path, {
                onSuccess: (res) => toast.success(res.message ?? "Calculation finalised"),
              })
            }
          />
        ) : null}
        {calc.can_manage && !calc.is_draft ? (
          <Button
            title="Reopen"
            variant="outline"
            fullWidth={false}
            loading={reopen.isPending}
            onPress={() =>
              reopen.mutate(path, {
                onSuccess: (res) => toast.success(res.message ?? "Calculation reopened"),
              })
            }
          />
        ) : null}
      </View>
    </View>
  );
}
