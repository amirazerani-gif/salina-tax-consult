/**
 * components/dashboard/shared/services/requestRow.tsx
 * One row of "Your service requests" with the web table's columns: request,
 * VAT period, status (and "Waiting for you"), due date and AED. Opens it.
 */
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { InfoRow } from "@/components/dashboard/shared/sectionCard";
import { Text } from "@/components/ui/text";
import type { ServiceRequestRow } from "@/hooks/resources/prod/Services.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatDate, formatNumber } from "@/lib/format";
import { useTheme } from "@/theme";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";
import { requestTone } from "./requestTone";

export function RequestRow({ item }: { item: ServiceRequestRow }) {
  const { theme, spacing } = useTheme();
  // An offers request has no price until one is accepted.
  const amount =
    item.status === "awaiting_offers" && !Number(item.amount) ? "—" : formatNumber(item.amount);
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.service} ${item.reference}`}
      onPress={() =>
        router.push({
          pathname: dashboardPath("serviceRequest/[id]"),
          params: { id: item.id },
        } as never)
      }
    >
      <Card padding={spacing.md} style={{ gap: spacing.xs }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Text semibold>
              {item.reference}
            </Text>
            <Text size="xs" dim>
              {item.service}
              {item.package ? ` · ${item.package}` : ""}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end", gap: 2 }}>
            <Badge label={item.status_label} tone={requestTone(item)} />
            {item.needs_action ? (
              <Text size="xs" style={{ color: theme.warning }}>
                Waiting for you
              </Text>
            ) : null}
          </View>
          <Icon name="chevron-forward" size={18} color={theme.textTertiary} />
        </View>
        <InfoRow label="VAT period" value={(!item.quote && item.period) || "—"} />
        <InfoRow label="Due" value={formatDate(item.due_date)} />
        <InfoRow label="AED" value={amount} bold />
      </Card>
    </Pressable>
  );
}
