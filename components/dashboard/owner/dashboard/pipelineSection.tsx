/**
 * components/dashboard/owner/dashboard/pipelineSection.tsx
 * "Where your documents are": the pipeline from draft to the buyer's inbox as
 * numbered rows with counts (GET /dashboard `invoices.pipeline`). Documents
 * with a problem are the last row, in the error color.
 */
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import type { Dashboard } from "@/hooks/resources/prod/owner/Dashboard.r";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";
import { CardTitle } from "./cardTitle";

const STAGES = [
  { key: "draft", label: "Drafts" },
  { key: "not_sent", label: "Issued, not sent" },
  { key: "sending", label: "On their way" },
  { key: "delivered", label: "Delivered" },
] as const;

export function PipelineSection({ data }: { data: Dashboard }) {
  const { theme, spacing } = useTheme();
  const pipeline = data.invoices.pipeline;

  return (
    <Card padding={spacing.lg} style={{ gap: spacing.md }}>
      <CardTitle
        title="Where your documents are"
        subtitle="From draft to the buyer's inbox."
      />
      <View style={{ gap: spacing.md }}>
        {STAGES.map((stage, i) => (
          <View
            key={stage.key}
            style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}
          >
            <View
              style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: theme.borderStrong,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text size="xs" dim>
                {i + 1}
              </Text>
            </View>
            <Text style={{ flex: 1 }}>{stage.label}</Text>
            <Text semibold>{pipeline[stage.key]}</Text>
          </View>
        ))}
        <View
          style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}
        >
          <Icon name="close-circle-outline" size={24} color={theme.error} />
          <Text style={{ flex: 1, color: theme.error }}>
            Rejected or undelivered
          </Text>
          <Text semibold style={{ color: theme.error }}>
            {pipeline.problem}
          </Text>
        </View>
      </View>
    </Card>
  );
}
