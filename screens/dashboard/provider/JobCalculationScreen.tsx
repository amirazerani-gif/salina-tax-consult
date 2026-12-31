/**
 * The VAT calculation of one job, reachable only from the job (`id` is the job's).
 * It reuses the organization screen's sections; VatJobContext points their
 * hooks at the job's endpoints.
 */
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { CalculationHeader } from "@/components/dashboard/shared/vatCalculation/calculationHeader";
import { ErrorBanner } from "@/components/dashboard/shared/vatCalculation/errorBanner";
import { FilesSection } from "@/components/dashboard/shared/vatCalculation/filesSection";
import { LinesSection } from "@/components/dashboard/shared/vatCalculation/linesSection";
import { PendingImport } from "@/components/dashboard/shared/vatCalculation/pendingImport";
import { ReportsSection } from "@/components/dashboard/shared/vatCalculation/reportsSection";
import { ReturnSummary } from "@/components/dashboard/shared/vatCalculation/returnSummary";
import { TotalsCards } from "@/components/dashboard/shared/vatCalculation/totalsCards";
import { TreatmentBreakdown } from "@/components/dashboard/shared/vatCalculation/treatmentBreakdown";
import { UploadSection } from "@/components/dashboard/shared/vatCalculation/uploadSection";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { useJobActions } from "@/hooks/resources/prod/Provider.r";
import { useVatCalculation, useVatOptions, VatJobContext } from "@/hooks/resources/prod/Vat.r";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";

export default function JobCalculationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <VatJobContext.Provider value={id}>
      <Calculation key={id} job={id} />
    </VatJobContext.Provider>
  );
}

function Calculation({ job }: { job: string }) {
  const query = useVatCalculation(job);
  const options = useVatOptions();
  const { attach } = useJobActions(job);
  const calc = query.data;

  if (query.isPending) return <ScreenLoading />;
  if (!calc) {
    return <ScreenError message="Mark the job as in progress, then open the calculation" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }

  return (
    <ProviderScroll query={query}>
      <CalculationHeader calc={calc} />
      {!calc.is_draft && calc.can_manage ? (
        <Button
          title="Add workbook to the job"
          loading={attach.isPending}
          onPress={() =>
            attach.mutate(
              { params: { path: { job } } },
              {
                onSuccess: (res) => {
                  toast.success((res as { message?: string }).message ?? "Workbook added to the job");
                  router.back(); // to the job, where the next step is to submit
                },
              },
            )
          }
        />
      ) : null}
      <TotalsCards calc={calc} />
      <ErrorBanner calc={calc} />
      {calc.can_import && calc.is_draft ? <UploadSection calc={calc} /> : null}
      {calc.pending ? <PendingImport calc={calc} pending={calc.pending} /> : null}
      <ReturnSummary calc={calc} options={options.data} />
      <TreatmentBreakdown calc={calc} />
      <LinesSection calc={calc} />
      <ReportsSection calc={calc} options={options.data} />
      <FilesSection calc={calc} />
      {options.data?.disclaimer ? <Text size="xs" dim>{options.data.disclaimer}</Text> : null}
    </ProviderScroll>
  );
}
