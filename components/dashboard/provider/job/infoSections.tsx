/** Read-only parts of a job, shared by both workflows: plan, customer and history. */
import { BulletList } from "@/components/dashboard/provider/bulletList";
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Text } from "@/components/ui/text";
import type { ProviderJob } from "@/hooks/resources/prod/Provider.r";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import React from "react";
import { View } from "react-native";

export function PlanSection({ job }: { job: ProviderJob }) {
  const plan = job.plan;
  if (!plan) return null;
  return (
    <SectionCard title={`${plan.interval_label} plan · ${plan.status_label}`} description={`${formatMoney(plan.amount, "AED")}${plan.automatic ? " · charged automatically by card" : ""}`}>
      <InfoRow label="Current period" value={plan.period_start ? `${formatDate(plan.period_start)} – ${formatDate(plan.period_end)}` : null} />
      <InfoRow label="Provider share" value={`${plan.share_percent}% of each payment`} />
      {plan.payments.map((p) => (
        <View key={p.id}>
          <Text size="sm">{formatDate(p.period_start)} – {formatDate(p.period_end)}</Text>
          <Text size="xs" dim>
            {p.reference} · {formatMoney(p.amount, "AED")} · you earn {formatMoney(p.earning, "AED")} · {p.paid_at ? `paid ${formatDate(p.paid_at)}` : p.status.replace("_", " ")}
          </Text>
        </View>
      ))}
    </SectionCard>
  );
}

export function JobInfo({ job }: { job: ProviderJob }) {
  return (
    <>
      <SectionCard title="Customer and job">
        <InfoRow label="Organization" value={job.customer.organization} />
        <InfoRow label="Legal entity" value={job.customer.legal_entity} />
        <InfoRow label="TRN" value={job.customer.trn} />
        <InfoRow label="Business activity" value={job.business_info.business_activity} />
        <InfoRow label="Emirate" value={job.business_info.emirate} />
        <InfoRow label="Invoices (about)" value={job.invoice_count} />
        <InfoRow label="Your share" value={`${job.share_percent}% of ${formatMoney(job.gross, "AED")}`} />
        {job.requirements ? <Text size="sm">{job.requirements}</Text> : null}
      </SectionCard>
      <BulletList title="What you deliver" items={job.expected} />
      <BulletList title="Documents asked of the customer" items={job.required_documents} />
      {job.instructions ? (
        <SectionCard title="Instructions from the platform" description={job.instructions} />
      ) : null}
      <SectionCard title="History">
        {job.history.map((h) => (
          <View key={`${h.at}${h.label}`}>
            <Text size="sm" semibold>{h.label}</Text>
            {h.note ? <Text size="sm" dim>{h.note}</Text> : null}
            <Text size="xs" dim>{formatDateTime(h.at)}</Text>
          </View>
        ))}
      </SectionCard>
    </>
  );
}
