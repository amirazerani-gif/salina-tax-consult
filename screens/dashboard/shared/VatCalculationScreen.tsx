/**
 * screens/dashboard/shared/VatCalculationScreen.tsx
 * One VAT calculation: title and actions (download workbook, finalise or
 * reopen), the four headline figures, the errors notice, upload and confirm a
 * file, the VAT return summary, the breakdown by treatment, the imported
 * lines, reports, uploaded files, the disclaimer and delete. What a person can change follows the calculation's
 * `can_manage` / `can_import` flags and whether it is still a draft; everyone
 * who can open it can read it and download the workbook. Pull down to refresh.
 */
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { CalculationHeader } from "@/components/dashboard/shared/vatCalculation/calculationHeader";
import { DeleteSection } from "@/components/dashboard/shared/vatCalculation/deleteSection";
import { ErrorBanner } from "@/components/dashboard/shared/vatCalculation/errorBanner";
import { FilesSection } from "@/components/dashboard/shared/vatCalculation/filesSection";
import { LinesSection } from "@/components/dashboard/shared/vatCalculation/linesSection";
import { PendingImport } from "@/components/dashboard/shared/vatCalculation/pendingImport";
import { ReportsSection } from "@/components/dashboard/shared/vatCalculation/reportsSection";
import { ReturnSummary } from "@/components/dashboard/shared/vatCalculation/returnSummary";
import { TotalsCards } from "@/components/dashboard/shared/vatCalculation/totalsCards";
import { TreatmentBreakdown } from "@/components/dashboard/shared/vatCalculation/treatmentBreakdown";
import { UploadSection } from "@/components/dashboard/shared/vatCalculation/uploadSection";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Text } from "@/components/ui/text";
import { useVatCalculation, useVatOptions } from "@/hooks/resources/prod/Vat.r";
import { useTheme } from "@/theme";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { RefreshControl, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function VatCalculationScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: calc, isPending, isError, refetch, isRefetching } = useVatCalculation(id);
  const options = useVatOptions();

  if (isPending) return <ScreenLoading />;
  if (isError || !calc) {
    return (
      <ScreenError
        message="We couldn't load this calculation"
        loading={isRefetching}
        onRetry={() => void refetch()}
      />
    );
  }

  const canImport = calc.can_import && calc.is_draft;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        padding: spacing.md,
        paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
        gap: spacing.md,
        maxWidth: 720,
        width: "100%",
        alignSelf: "center",
      }}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => void refetch()}
          tintColor={theme.primary}
        />
      }
    >
      <CalculationHeader calc={calc} />
      <TotalsCards calc={calc} />
      <ErrorBanner calc={calc} />
      {canImport ? <UploadSection calc={calc} /> : null}
      {calc.pending ? <PendingImport calc={calc} pending={calc.pending} /> : null}
      <ReturnSummary calc={calc} options={options.data} />
      <TreatmentBreakdown calc={calc} />
      <LinesSection calc={calc} />
      <ReportsSection calc={calc} options={options.data} />
      <FilesSection calc={calc} />
      {options.data?.disclaimer ? (
        <Text size="xs" dim>
          {options.data.disclaimer}
        </Text>
      ) : null}
      {calc.can_manage && calc.is_draft ? <DeleteSection calc={calc} /> : null}
    </ScrollView>
  );
}
