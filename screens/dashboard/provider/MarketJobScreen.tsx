/** One open job: what it is, then either the offer form or "Accept this job". */
import { BulletList } from "@/components/dashboard/provider/bulletList";
import { OfferForm } from "@/components/dashboard/provider/marketplace/offerForm";
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { useAcceptJob, useMarketJob } from "@/hooks/resources/prod/Provider.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatDate, formatMoney } from "@/lib/format";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";

export default function MarketJobScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useMarketJob(id);
  const accept = useAcceptJob();
  const [ask, setAsk] = useState(false);
  const job = query.data;

  if (query.isPending) return <ScreenLoading />;
  if (!job) {
    return <ScreenError message="This job is no longer available" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }

  return (
    <ProviderScroll query={query}>
      <Text family="heading" size="xxl">{[job.service, job.package].filter(Boolean).join(" · ")}</Text>
      <Text size="sm" dim>{[job.reference, job.period].filter(Boolean).join(" · ")}</Text>
      <SectionCard title="The job">
        {job.quote ? (
          <InfoRow label="Your share of the price" value={`${job.share_percent}%`} bold />
        ) : (
          <InfoRow label="You earn" value={formatMoney(job.earning, "AED")} bold />
        )}
        <InfoRow label="Deadline" value={job.due_date ? formatDate(job.due_date) : null} />
        <InfoRow label="Business activity" value={job.business_activity} />
        <InfoRow label="Emirate" value={job.emirate} />
        <InfoRow label="VAT filing" value={job.filing_frequency} />
        <InfoRow label="Invoices (about)" value={job.invoice_count} />
        <InfoRow label="Published" value={formatDate(job.published_at)} />
        {job.requirements ? <Text size="sm">{job.requirements}</Text> : null}
        <Text size="xs" dim>The customer's name and documents are shown once the job is yours.</Text>
      </SectionCard>
      <BulletList title="What you deliver" items={job.expected} />
      <BulletList title="Documents the customer is asked for" items={job.required_documents} />
      {job.quote ? (
        <OfferForm key={job.id} job={job} />
      ) : (
        <Button title="Accept this job" onPress={() => setAsk(true)} />
      )}
      <ConfirmModal
        visible={ask}
        title="Accept this job?"
        message={`It becomes one of your jobs, and you earn ${formatMoney(job.earning, "AED")}.`}
        confirmLabel="Accept"
        loading={accept.isPending}
        onClose={() => setAsk(false)}
        onConfirm={() =>
          accept.mutate(
            { params: { path: { job: job.id } } },
            {
              onSuccess: (res) => {
                setAsk(false);
                toast.success(res.message ?? "The job is yours");
                router.replace({ pathname: dashboardPath("job/[id]"), params: { id: res.data.job_id } });
              },
              onError: () => setAsk(false),
            },
          )
        }
      />
    </ProviderScroll>
  );
}
