/**
 * components/dashboard/owner/dashboard/glanceSection.tsx
 * "At a glance": four numbers for the last 30 days: documents issued,
 * delivered (with its share of issued), on their way, and net VAT invoiced
 * in AED (GET /dashboard `invoices.last30`).
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { Dashboard } from "@/hooks/resources/prod/owner/Dashboard.r";
import { formatNumber } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

function Stat({
  label,
  value,
  prefix,
  caption,
}: {
  label: string;
  value: string;
  prefix?: string;
  caption: string;
}) {
  const { spacing } = useTheme();
  return (
    <Card padding={spacing.md} style={{ flex: 1, gap: spacing.xs }}>
      <Text size="sm" dim>
        {label}
      </Text>
      {prefix ? (
        <Text size="sm" dim>
          {prefix}
        </Text>
      ) : null}
      <Text family="heading" size="xxl" semibold>
        {value}
      </Text>
      <Text size="xs" dim>
        {caption}
      </Text>
    </Card>
  );
}

export function GlanceSection({ data }: { data: Dashboard }) {
  const { spacing } = useTheme();
  const { issued, delivered, in_progress, vat_aed } = data.invoices.last30;
  const share = issued > 0 ? Math.round((delivered / issued) * 100) : 0;

  return (
    <View style={{ gap: spacing.sm }}>
      <Text size="sm" semibold dim>
        At a glance
      </Text>
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <Stat label="Documents issued" value={String(issued)} caption="Last 30 days" />
        <Stat
          label="Delivered"
          value={String(delivered)}
          caption={`Last 30 days · ${share}% of issued`}
        />
      </View>
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <Stat
          label="On their way"
          value={String(in_progress)}
          caption="Right now, waiting for the network"
        />
        <Stat
          label="Net VAT invoiced"
          prefix="AED"
          value={formatNumber(vat_aed)}
          caption="Last 30 days · invoices minus credit notes"
        />
      </View>
    </View>
  );
}
