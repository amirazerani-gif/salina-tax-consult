/**
 * components/dashboard/owner/receivedDetails/receivedInfoSection.tsx
 * Who sent the document and who received it (names and TRNs), and its dates:
 * issued, due, received and, once reviewed, when and by whom.
 */
import { LabelValue } from "@/components/dashboard/owner/invoiceDetails/labelValue";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { ReceivedDetail } from "@/hooks/resources/prod/owner/Received.r";
import { formatDate, formatDateTime } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

function Party({
  title,
  name,
  trn,
}: {
  title: string;
  name: string;
  trn: string;
}) {
  const { spacing } = useTheme();
  return (
    <Card padding={spacing.lg} style={{ gap: spacing.xs }}>
      <Text semibold style={{ marginBottom: spacing.xs }}>
        {title}
      </Text>
      <Text size="sm">{name}</Text>
      <Text size="sm" dim>
        TRN {trn}
      </Text>
    </Card>
  );
}

export function ReceivedInfoSection({ doc }: { doc: ReceivedDetail }) {
  const { spacing } = useTheme();
  const cells = [
    { label: "Issue date", value: formatDate(doc.issue_date) },
    { label: "Due date", value: formatDate(doc.due_date) },
    { label: "Received", value: formatDateTime(doc.received_at) },
    { label: "Currency", value: doc.currency },
    ...(doc.reviewed
      ? [
          { label: "Reviewed", value: formatDateTime(doc.reviewed_at) },
          { label: "Reviewed by", value: doc.reviewed_by },
        ]
      : []),
  ];

  return (
    <>
      <Party title="Supplier" name={doc.supplier} trn={doc.supplier_trn} />
      <Party title="Receiver" name={doc.receiver} trn={doc.receiver_trn} />
      <Card padding={spacing.lg}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: spacing.md }}>
          {cells.map((c) => (
            <View key={c.label} style={{ width: "50%", paddingRight: spacing.sm }}>
              <LabelValue label={c.label} value={c.value} />
            </View>
          ))}
        </View>
      </Card>
    </>
  );
}
