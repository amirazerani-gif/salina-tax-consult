/** A job in "Jobs in hand" and "My jobs"; opens its workspace. */
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { ProviderJobRow } from "@/hooks/resources/prod/Provider.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatDate, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";

export function jobTone(status: ProviderJobRow["status"]) {
  if (status === "completed") return "success" as const;
  if (status === "cancelled") return "error" as const;
  if (status === "awaiting_documents" || status === "revision_requested") return "warning" as const;
  return "primary" as const;
}

export function JobRow({
  job,
}: {
  job: Pick<ProviderJobRow, "id" | "reference" | "service" | "period" | "status" | "status_label" | "due_date" | "overdue" | "earning">;
}) {
  const { theme, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: dashboardPath("job/[id]"), params: { id: job.id } })}
    >
      <Card padding={spacing.md} style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Text semibold>{job.reference}</Text>
            <Text size="sm" dim>{job.service}</Text>
            {job.period ? <Text size="xs" dim>{job.period}</Text> : null}
          </View>
          <Text semibold>{formatMoney(job.earning, "AED")}</Text>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Badge label={job.status_label} tone={jobTone(job.status)} />
          {job.due_date ? (
            <Text size="xs" style={{ color: job.overdue ? theme.error : theme.textSecondary }}>
              Due {formatDate(job.due_date)}
            </Text>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}
