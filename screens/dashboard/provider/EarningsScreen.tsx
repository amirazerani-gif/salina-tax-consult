/** Earnings per job (each opens the job), totals, and the payouts received. */
import { PayoutNotice } from "@/components/dashboard/provider/payoutNotice";
import { PagedList } from "@/components/dashboard/shared/pagedList";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useProviderEarnings } from "@/hooks/resources/prod/Provider.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatDate, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";

const TOTALS = [
  ["total", "Earned in total"],
  ["pending", "Pending"],
  ["approved", "Approved, awaiting payout"],
  ["paid", "Paid"],
] as const;
const TONES = { pending: "warning", approved: "primary", paid: "success", cancelled: "error" } as const;

export default function EarningsScreen() {
  const { spacing } = useTheme();
  const query = useProviderEarnings();
  const meta = query.data?.meta;

  return (
    <PagedList
      query={query}
      items={query.data?.items ?? []}
      keyExtractor={(e) => e.id}
      renderItem={(e) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: dashboardPath("job/[id]"), params: { id: e.job_id } })}
        >
          <Card padding={spacing.md} style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: "row", gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Text semibold>{e.job}</Text>
                <Text size="sm" dim>{e.service}</Text>
              </View>
              <Text semibold>{formatMoney(e.amount, "AED")}</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <Badge label={e.status.charAt(0).toUpperCase() + e.status.slice(1)} tone={TONES[e.status]} />
              <Text size="xs" dim style={{ flex: 1 }}>
                {e.share_percent}% of {formatMoney(e.gross, "AED")}{e.payout ? ` · ${e.payout}` : ""}
              </Text>
            </View>
          </Card>
        </Pressable>
      )}
      header={
        <View style={{ gap: spacing.sm }}>
          <ScreenHeader title="Earnings" description="What you earned, and the payouts you received." />
          {meta?.payout_details_missing ? <PayoutNotice /> : null}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {meta ? TOTALS.map(([key, label]) => (
              <Card key={key} padding={spacing.md} style={{ flexBasis: "47%", flexGrow: 1 }}>
                <Text size="xs" dim>{label}</Text>
                <Text semibold>{formatMoney(meta.totals[key], "AED")}</Text>
              </Card>
            )) : null}
          </View>
          <Text family="heading" size="xl">Earnings by job</Text>
        </View>
      }
      footer={
        <SectionCard title="Payouts">
          {meta?.payouts.length ? null : <Text size="sm" dim>No payouts yet.</Text>}
          {meta?.payouts.map((p) => (
            <View key={p.id}>
              <InfoRow label={p.reference} value={formatMoney(p.amount, "AED")} />
              <Text size="xs" dim>{[formatDate(p.paid_at), p.method, p.payment_reference].filter(Boolean).join(" · ")}</Text>
            </View>
          ))}
        </SectionCard>
      }
      emptyMessage="No earnings yet."
      errorMessage="We couldn't load your earnings. Pull down to try again."
    />
  );
}
