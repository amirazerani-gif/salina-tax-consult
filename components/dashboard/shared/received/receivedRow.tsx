/**
 * components/dashboard/shared/received/receivedRow.tsx
 * One document a supplier sent you: its number and total, the supplier,
 * the issue and due dates, and a "New" or "Reviewed" badge. Pressing it
 * opens the document.
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { ReceivedListItem } from "@/hooks/resources/prod/Received.r";
import { formatDate, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";

export function ReceivedRow({ item }: { item: ReceivedListItem }) {
  const { spacing } = useTheme();
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: dashboardPath("receivedDetails/[id]"),
          params: { id: item.id },
        })
      }
      accessibilityRole="button"
    >
      <Card padding={spacing.md} style={{ gap: spacing.sm }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            gap: spacing.md,
          }}
        >
          <Text semibold>{item.number}</Text>
          <Text semibold>{formatMoney(item.gross_total, item.currency)}</Text>
        </View>
        <View style={{ gap: 2 }}>
          <Text numberOfLines={1}>{item.supplier}</Text>
          <Text size="sm" dim>
            Issued {formatDate(item.issue_date)} · Due {formatDate(item.due_date)}
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <Badge
            label={item.reviewed ? "Reviewed" : "New"}
            tone={item.reviewed ? "success" : "primary"}
          />
        </View>
      </Card>
    </Pressable>
  );
}
