/**
 * components/dashboard/owner/invoiceDetails/historySection.tsx
 * The document's history, newest first as the API sends it: each status
 * change ("Draft → Finalised"), who made it, when, and the note attached.
 */
import { Text } from "@/components/ui/text";
import type { InvoiceDetail } from "@/hooks/resources/prod/owner/Invoices.r";
import { formatDateTime } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

const label = (s: string | null) =>
  s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/[_-]+/g, " ") : null;

export function HistorySection({ history }: { history: InvoiceDetail["history"] }) {
  const { theme, spacing } = useTheme();
  if (history.length === 0) return null;

  return (
    <View style={{ gap: spacing.sm }}>
      <Text semibold>History</Text>
      <View
        style={{
          borderLeftWidth: 2,
          borderLeftColor: theme.border,
          paddingLeft: spacing.md,
          gap: spacing.md,
        }}
      >
        {history.map((h) => (
          <View key={h.id} style={{ gap: 2 }}>
            <Text size="sm">
              <Text size="sm" semibold>
                {h.from ? `${label(h.from)} → ${label(h.to)}` : label(h.to)}
              </Text>{" "}
              · {h.user}
            </Text>
            <Text size="xs" dim>
              {formatDateTime(h.recorded_at)}
              {h.note ? ` · ${h.note}` : ""}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
