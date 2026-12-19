/**
 * components/dashboard/shared/dashboard/problemsSection.tsx
 * "What went wrong": the documents with a problem and the reason the network
 * gave (GET /dashboard `invoices.problems`). Each row opens the document.
 * Hidden when there are none.
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import type { Dashboard } from "@/hooks/resources/prod/Dashboard.r";
import { statusTone } from "@/lib/invoiceStatus";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";

export function ProblemsSection({ data }: { data: Dashboard }) {
  const { theme, spacing } = useTheme();
  const problems = data.invoices.problems;
  if (problems.length === 0) return null;

  return (
    <Card padding={0} style={{ overflow: "hidden" }}>
      <View
        style={{
          padding: spacing.md,
          backgroundColor: theme.surfaceSecondary,
          borderBottomWidth: 1,
          borderBottomColor: theme.border,
        }}
      >
        <Text size="sm" semibold dim>
          What went wrong
        </Text>
      </View>
      {problems.map((p, i) => (
        <Pressable
          key={p.id}
          onPress={() =>
            router.push({
              pathname: dashboardPath("invoiceDetails/[id]"),
              params: { id: p.id },
            })
          }
          accessibilityRole="button"
          style={{
            padding: spacing.md,
            gap: spacing.xs,
            borderTopWidth: i === 0 ? 0 : 1,
            borderTopColor: theme.border,
          }}
        >
          <View style={{ flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" }}>
            <Text semibold>{p.number}</Text>
            <Text dim>{p.customer}</Text>
          </View>
          <View style={{ flexDirection: "row" }}>
            <Badge label={p.status_label} tone={statusTone(p.status, p.status_label)} />
          </View>
          <View style={{ flexDirection: "row", gap: spacing.sm, alignItems: "center" }}>
            <Text size="sm" dim style={{ flex: 1 }}>
              {p.reason}
            </Text>
            <Icon name="chevron-forward" size={16} color={theme.textTertiary} />
          </View>
        </Pressable>
      ))}
    </Card>
  );
}
