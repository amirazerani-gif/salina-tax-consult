/**
 * components/dashboard/owner/receivedDetails/receivedTotalsSection.tsx
 * Net, VAT and total of a received document, in its currency.
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { ReceivedDetail } from "@/hooks/resources/prod/owner/Received.r";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Text size="sm" semibold={strong} dim={!strong}>
        {label}
      </Text>
      <Text size="sm" semibold={strong}>
        {value}
      </Text>
    </View>
  );
}

export function ReceivedTotalsSection({ doc }: { doc: ReceivedDetail }) {
  const { spacing } = useTheme();
  return (
    <Card padding={spacing.lg} style={{ gap: spacing.xs }}>
      <Row label="Net" value={formatMoney(doc.net_total, doc.currency)} />
      <Row label="VAT" value={formatMoney(doc.tax_total, doc.currency)} />
      <Row label="Total" value={formatMoney(doc.gross_total, doc.currency)} strong />
    </Card>
  );
}
