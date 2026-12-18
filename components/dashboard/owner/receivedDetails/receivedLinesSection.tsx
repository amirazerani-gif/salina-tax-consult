/**
 * components/dashboard/owner/receivedDetails/receivedLinesSection.tsx
 * The lines of a received document: description, quantity × unit price,
 * the VAT rate and the line total.
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { ReceivedDetail } from "@/hooks/resources/prod/owner/Received.r";
import { formatNumber } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function ReceivedLinesSection({ doc }: { doc: ReceivedDetail }) {
  const { theme, spacing } = useTheme();
  if (doc.lines.length === 0) return null;

  return (
    <Card padding={0} style={{ overflow: "hidden" }}>
      {doc.lines.map((line, i) => (
        <View
          key={i}
          style={{
            flexDirection: "row",
            gap: spacing.md,
            padding: spacing.md,
            borderTopWidth: i === 0 ? 0 : 1,
            borderTopColor: theme.border,
          }}
        >
          <Text size="sm" dim style={{ width: 18 }}>
            {i + 1}
          </Text>
          <View style={{ flex: 1, gap: 2 }}>
            <Text size="sm" medium>
              {line.description}
            </Text>
            <Text size="xs" dim>
              {formatNumber(line.quantity, 0)} × {formatNumber(line.unit_price)}
              {" · "}VAT {formatNumber(line.vat_rate, 0)}%
            </Text>
          </View>
          <Text size="sm" medium>
            {formatNumber(line.line_total)}
          </Text>
        </View>
      ))}
    </Card>
  );
}
