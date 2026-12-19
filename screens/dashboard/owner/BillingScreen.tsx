/**
 * screens/dashboard/owner/BillingScreen.tsx
 * Plan & usage (view only): the plan, its limits and the documents counted
 * each month, then the plan history. The month select changes which month's
 * documents (and usage) are shown; the list pages in as you scroll, and each
 * document opens its invoice details. To change plans the customer contacts
 * the team, so there is nothing to edit here.
 */
import { EntryRow } from "@/components/dashboard/owner/billing/entryRow";
import { PeriodSelect, currentPeriod } from "@/components/dashboard/owner/billing/periodSelect";
import { PlanCards } from "@/components/dashboard/owner/billing/planCards";
import { PlanHistory } from "@/components/dashboard/owner/billing/planHistory";
import { PagedList } from "@/components/dashboard/shared/pagedList";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { Text } from "@/components/ui/text";
import {
  useBilling,
  useBillingEntries,
} from "@/hooks/resources/prod/owner/Billing.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export default function BillingScreen() {
  const { spacing } = useTheme();
  const [period, setPeriod] = useState(currentPeriod());
  const billing = useBilling(period);
  const entries = useBillingEntries(period);

  // First load only: after that the period select keeps the screen in place.
  if (billing.isPending && !billing.data) return <ScreenLoading />;
  if (!billing.data) {
    return (
      <ScreenError
        message="We couldn't load your plan"
        loading={billing.isRefetching}
        onRetry={() => void billing.refetch()}
      />
    );
  }

  return (
    <PagedList
      query={{
        ...entries,
        refetch: () => Promise.all([billing.refetch(), entries.refetch()]),
      }}
      items={entries.data?.items ?? []}
      keyExtractor={(item) => item.id}
      renderItem={(item) => <EntryRow entry={item} />}
      header={
        <View style={{ gap: spacing.sm }}>
          <ScreenHeader
            title="Plan & usage"
            description="Your plan, its limits and the documents counted each month."
          />
          <PlanCards billing={billing.data} />
          <Text size="sm" dim style={{ marginTop: spacing.sm }}>
            To change your plan, contact our team. Plan changes take effect from
            the date agreed.
          </Text>
          <View style={{ gap: spacing.sm }}>
            <Text semibold>Documents counted</Text>
            <PeriodSelect value={period} onChange={setPeriod} />
          </View>
        </View>
      }
      emptyMessage="No documents were counted in this month."
      errorMessage="We couldn't load the counted documents. Pull down to try again."
      footer={<PlanHistory history={billing.data.history} />}
    />
  );
}
