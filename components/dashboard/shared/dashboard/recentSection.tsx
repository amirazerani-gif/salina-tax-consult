/**
 * components/dashboard/shared/dashboard/recentSection.tsx
 * "Recent documents": the latest invoices and credit notes with their status
 * (GET /dashboard `invoices.recent`). A row opens the document; "View all"
 * opens the invoices tab. A draft has no number yet and reads "(draft)".
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { TextLink } from "@/components/auth/textLink";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { Dashboard } from "@/hooks/resources/prod/Dashboard.r";
import { formatUpdated } from "@/lib/format";
import { statusTone } from "@/lib/invoiceStatus";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";
import { CardTitle } from "./cardTitle";

export function RecentSection({ data }: { data: Dashboard }) {
  const { theme, spacing } = useTheme();
  const recent = data.invoices.recent;

  return (
    <Card padding={0} style={{ overflow: "hidden" }}>
      <View style={{ padding: spacing.lg, paddingBottom: spacing.md }}>
        <CardTitle
          title="Recent documents"
          right={
            <TextLink
              size="sm"
              onPress={() => router.push(dashboardPath("invoices"))}
            >
              View all
            </TextLink>
          }
        />
      </View>
      {recent.length === 0 ? (
        <Text dim style={{ padding: spacing.lg, paddingTop: 0 }}>
          No documents yet.
        </Text>
      ) : null}
      {recent.map((doc) => (
        <Pressable
          key={doc.id}
          onPress={() =>
            router.push({
              pathname: dashboardPath("invoiceDetails/[id]"),
              params: { id: doc.id },
            })
          }
          accessibilityRole="button"
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.md,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
            borderTopWidth: 1,
            borderTopColor: theme.border,
          }}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text medium numberOfLines={1}>
              {doc.customer}
            </Text>
            <Text size="xs" dim numberOfLines={1}>
              {doc.type} {doc.number ?? "(draft)"} · {formatUpdated(doc.updated)}
            </Text>
          </View>
          <Badge
            label={doc.status_label}
            tone={statusTone(doc.status, doc.status_label)}
          />
        </Pressable>
      ))}
    </Card>
  );
}
