/**
 * components/dashboard/shared/vatCalculation/reportsSection.tsx
 * "Reports": one row per sheet of the workbook (summary, VAT return, output
 * VAT…) that downloads that sheet. Names come from GET /vat/options.
 */
import { ActionRow } from "@/components/dashboard/shared/actionRow";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import {
  useDownloadVatFile,
  type VatCalculationView,
  type VatOptions,
} from "@/hooks/resources/prod/Vat.r";
import React from "react";

export function ReportsSection({
  calc,
  options,
}: {
  calc: VatCalculationView;
  options?: VatOptions;
}) {
  const download = useDownloadVatFile();
  const reports = Object.entries(options?.reports ?? {});
  if (reports.length === 0) return null;
  return (
    <SectionCard title="Reports" description="The VAT workbook has every report as a sheet. You can also download one report on its own.">
      {reports.map(([key, label]) => (
        <ActionRow
          key={key}
          icon="document-text-outline"
          title={label}
          loading={
            download.isPending &&
            download.variables?.what === "report" &&
            download.variables.report === key
          }
          onPress={() => download.mutate({ what: "report", id: calc.id, report: key, name: label })}
        />
      ))}
    </SectionCard>
  );
}
