/**
 * components/dashboard/owner/dashboard/usageSection.tsx
 * "Plan usage": the plan and month, and how many documents this month's plan
 * has used (GET /dashboard `usage`). With no included amount (`included` is
 * null) it shows the count alone. Documents beyond the plan are listed as
 * overage.
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { Dashboard } from "@/hooks/resources/prod/owner/Dashboard.r";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";
import { CardTitle } from "./cardTitle";

export function UsageSection({ data }: { data: Dashboard }) {
  const { theme, spacing } = useTheme();
  const { plan, included, used, overage, month } = data.usage;
  const ratio = included ? Math.min(used / included, 1) : 0;

  return (
    <Card padding={spacing.lg} style={{ gap: spacing.md }}>
      <CardTitle title="Plan usage" subtitle={`${plan ?? "No plan"} · ${month}`} />
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text size="sm" dim>
            Documents this month
          </Text>
          <Text size="sm" semibold>
            {included != null ? `${used} of ${included}` : used}
          </Text>
        </View>
        {included != null ? (
          <View
            style={{
              height: 6,
              borderRadius: 3,
              backgroundColor: theme.border,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                width: `${ratio * 100}%`,
                height: "100%",
                backgroundColor: overage > 0 ? theme.warning : theme.primary,
              }}
            />
          </View>
        ) : null}
        {overage > 0 ? (
          <Text size="xs" style={{ color: theme.warning }}>
            {overage} over the included amount
          </Text>
        ) : null}
      </View>
    </Card>
  );
}
