/** Every other job: documents, files and submit. VAT jobs also get their calculation. */
import { InfoRow } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import type { ProviderJob } from "@/hooks/resources/prod/Provider.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatMoney } from "@/lib/format";
import { router } from "expo-router";
import React from "react";
import { CustomerFiles, MyFiles } from "./filesSection";
import { CustomerLogin } from "./loginSection";
import { WorkSection } from "./workSection";

export function StandardWorkflow({ job }: { job: ProviderJob }) {
  const calc = job.calculation;
  // The API has no "is a VAT job" flag: read it from the existing calculation or the file labels.
  const isVat = !!calc || /vat/i.test(`${job.service} ${job.categories.deliverable}`);
  return (
    <>
      <WorkSection job={job}>
        {isVat && (calc || (job.can.work && job.status !== "assigned")) ? (
          <Button
            title={calc ? "Open the VAT calculation" : "Start the VAT calculation"}
            variant="outline"
            onPress={() => router.push({ pathname: dashboardPath("jobCalculation/[id]"), params: { id: job.id } })}
          />
        ) : null}
        {calc ? (
          <InfoRow label={`${calc.reference} · ${calc.lines} lines · ${calc.is_draft ? "draft" : "finalised"}`} value={formatMoney(calc.net_vat, "AED")} />
        ) : null}
      </WorkSection>
      <CustomerFiles job={job} />
      <CustomerLogin job={job} />
      <MyFiles job={job} blocked={job.has_current_deliverable ? null : "Upload the final file first."} />
    </>
  );
}
