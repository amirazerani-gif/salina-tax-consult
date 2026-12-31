/** The provider's landing screen: payout notice, job counts, earnings and jobs in hand. */
import { JobRow } from "@/components/dashboard/provider/jobRow";
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useProviderDashboard } from "@/hooks/resources/prod/Provider.r";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

const STATS = [
  ["available", "Available jobs"],
  ["accepted", "Your active jobs"],
  ["in_progress", "In progress"],
  ["waiting_approval", "Waiting for approval"],
  ["revisions", "Revisions requested"],
  ["completed", "Completed"],
] as const;
const EARNINGS = [
  ["total", "Earned in total (approved and paid)"],
  ["approved", "Approved, waiting for payout"],
  ["paid", "Paid to you"],
] as const;

export default function DashboardScreen() {
  const { theme, spacing } = useTheme();
  const query = useProviderDashboard();
  const data = query.data;

  if (query.isPending) return <ScreenLoading />;
  if (!data) {
    return <ScreenError message="We couldn't load your dashboard" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }

  return (
    <ProviderScroll query={query}>
      <ScreenHeader
        title={`Hello, ${data.greetingName}`}
        description="Your service jobs and earnings."
      />
      {data.payoutDetailsMissing ? (
        <Card padding={spacing.md} bg={`${theme.warning}1F`} style = {{marginTop: -10}}>
          <Text size="sm">
            Add your bank details so we can pay your earnings. For now, add payout details on our website.
          </Text>
        </Card>
      ) : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        {STATS.map(([key, label]) => (
          <Card key={key} padding={spacing.md} style={{ flexBasis: "47%", flexGrow: 1 }}>
            <Text size="xs" dim>{label}</Text>
            <Text size="xl" semibold>{data.stats[key]}</Text>
          </Card>
        ))}
      </View>
      {EARNINGS.map(([key, label]) => (
        <Card key={key} padding={spacing.md}>
          <Text size="xs" dim>{label}</Text>
          <Text size="xl" semibold>{formatMoney(data.earnings[key], "AED")}</Text>
        </Card>
      ))}
      {/* Grouped so the rows sit as close as in the other lists. */}
      <View style={{ gap: spacing.sm }}>
        <Text family="heading" size="xl">Jobs in hand</Text>
        {data.jobs.length ? (
          data.jobs.map((job) => <JobRow key={job.id} job={job} />)
        ) : (
          <Text dim>No jobs in hand. Find one in the marketplace.</Text>
        )}
      </View>
    </ProviderScroll>
  );
}
