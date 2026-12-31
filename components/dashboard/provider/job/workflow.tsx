/**
 * The work of a job as numbered steps. All jobs: collect documents → (their own
 * middle step) → send for review. E-invoicing adds the TrustBill keys, VAT
 * jobs the calculation. The first unfinished step is open; any can be opened.
 */
import { InfoRow } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import type { ProviderJob } from "@/hooks/resources/prod/Provider.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatMoney } from "@/lib/format";
import { router } from "expo-router";
import React, { useState } from "react";
import { ConnectionSection } from "./connectionSection";
import { CustomerFiles, MyFiles } from "./filesSection";
import { CustomerLogin } from "./loginSection";
import { RequestDocuments } from "./requestDocuments";
import { StatusCard } from "./statusCard";
import { StepCard } from "./stepCard";
import { StepTimeline } from "./stepTimeline";

type Step = { key: string; label: string; title: string; hint: string; done: boolean; content: React.ReactNode };

export function Workflow({ job }: { job: ProviderJob }) {
  // Only what the person opened or closed; otherwise the current step is open.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const sent = job.status === "submitted" || job.status === "completed";
  const connected = !!(job.connections?.live || job.connections?.sandbox);
  const calc = job.calculation;
  // The API has no "is a VAT job" flag: read it from the existing calculation or the file labels.
  const isVat = !job.onboarding && (!!calc || /vat/i.test(`${job.service} ${job.categories.deliverable}`));

  let middle: Step | null = null;
  if (job.onboarding) {
    middle = {
      key: "connect",
      label: "TrustBill",
      title: "Connect TrustBill",
      hint: `Onboard ${job.customer.legal_entity ?? "the company"} and enter its keys`,
      done: connected,
      content: <ConnectionSection job={job} />,
    };
  } else if (isVat) {
    middle = {
      key: "calc",
      label: "VAT calc",
      title: "Prepare the VAT calculation",
      hint: "Upload sales and purchases, finalise, add the workbook",
      done: job.has_current_deliverable,
      content: (
        <>
          {calc ? (
            <InfoRow label={`${calc.reference} · ${calc.lines} lines · ${calc.is_draft ? "draft" : "finalised"}`} value={formatMoney(calc.net_vat, "AED")} />
          ) : null}
          {calc || (job.can.work && job.status !== "assigned") ? (
            <Button
              title={calc ? "Open the VAT calculation" : "Start the VAT calculation"}
              onPress={() => router.push({ pathname: dashboardPath("jobCalculation/[id]"), params: { id: job.id } })}
            />
          ) : (
            <Text size="sm" dim>Start the job first.</Text>
          )}
          {calc && !calc.is_draft && !job.has_current_deliverable ? (
            <Text size="sm">Open the calculation and press "Add workbook to the job".</Text>
          ) : null}
        </>
      ),
    };
  }

  const gotDocuments = job.customer_files.length > 0 && (!job.login.needed || job.login.given);
  const blocked = job.onboarding
    ? connected ? null : "Save the TrustBill keys first (step 2)."
    : job.has_current_deliverable ? null : "Upload the final file first.";

  const steps: Step[] = [
    {
      key: "documents",
      label: "Documents",
      title: job.login.needed ? "Get documents and FTA login" : "Get the customer's documents",
      hint: job.customer_files.length ? `${job.customer_files.length} file(s) received` : "Nothing received yet",
      // A finished middle step means the documents were enough.
      done: gotDocuments || !!middle?.done || sent,
      content: (
        <>
          <CustomerFiles job={job} />
          <CustomerLogin job={job} />
          <RequestDocuments job={job} />
        </>
      ),
    },
    ...(middle ? [middle] : []),
    {
      key: "send",
      label: "Send",
      title: "Send to the customer",
      hint: job.onboarding ? "Add a summary and submit" : "Upload the final file, add a summary, submit",
      done: sent,
      content: <MyFiles job={job} blocked={blocked} />,
    },
  ];
  const current = job.status === "cancelled" ? undefined : steps.find((s) => !s.done);

  return (
    <>
      <StepTimeline
        steps={steps}
        current={current?.key}
        onSelect={(key) => setToggled((t) => ({ ...t, [key]: true }))}
      />
      <StatusCard
        job={job}
        next={
          current
            ? `${current.title}: ${current.hint.toLowerCase()}.`
            : undefined
        }
      />
      {steps.map((s, i) => {
        const open = toggled[s.key] ?? s.key === current?.key;
        return (
          <StepCard
            key={s.key}
            number={i + 1}
            title={s.title}
            hint={s.hint}
            done={s.done}
            current={s.key === current?.key}
            open={open}
            onToggle={() => setToggled((t) => ({ ...t, [s.key]: !open }))}
          >
            {s.content}
          </StepCard>
        );
      })}
    </>
  );
}
