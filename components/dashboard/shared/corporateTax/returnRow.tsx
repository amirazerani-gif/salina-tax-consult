import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { TaxListItem } from "@/hooks/resources/prod/Tax.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";
import { taxStatus } from "./status";

export function ReturnRow({ item }: { item: TaxListItem }) {
  const { spacing } = useTheme();
  // The schema types `progress` as a list on the list endpoint and as an object on the detail.
  const progress = [item.progress].flat()[0];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        router.push({ pathname: dashboardPath("taxReturn/[id]"), params: { id: item.id } })
      }
    >
      <Card padding={spacing.md} style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Text semibold>{item.title}</Text>
            <Text size="xs" dim>
              {item.reference} · {item.period}
            </Text>
          </View>
          <Badge {...taxStatus(item.is_draft, item.review_status)} />
        </View>
        {progress ? (
          <Text size="xs" dim>
            Data filled: {progress.filled} / {progress.total}
          </Text>
        ) : null}
      </Card>
    </Pressable>
  );
}
