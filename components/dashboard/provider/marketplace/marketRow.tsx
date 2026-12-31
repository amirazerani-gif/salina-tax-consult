import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { MarketJobRow } from "@/hooks/resources/prod/Provider.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatDate, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";

export function MarketRow({ job }: { job: MarketJobRow }) {
  const { spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: dashboardPath("marketJob/[id]"), params: { id: job.id } })}
    >
      <Card padding={spacing.md} style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Text semibold>{job.service}</Text>
            <Text size="xs" dim>{[job.reference, job.package].filter(Boolean).join(" · ")}</Text>
          </View>
          {job.quote ? (
            <Badge label={job.my_offer ? "Offer sent" : "Open for offers"} tone="primary" />
          ) : (
            <Text semibold>{formatMoney(job.earning, "AED")}</Text>
          )}
        </View>
        <Text size="sm" dim>
          {job.business_activity} · {job.emirate} · {job.invoice_count} invoices
        </Text>
        {job.period ? <Text size="xs" dim>{job.period}</Text> : null}
        {job.due_date ? <Text size="xs" dim>Deadline {formatDate(job.due_date)}</Text> : null}
      </Card>
    </Pressable>
  );
}
