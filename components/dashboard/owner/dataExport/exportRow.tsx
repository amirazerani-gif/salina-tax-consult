/**
 * components/dashboard/owner/dataExport/exportRow.tsx
 * One export: when it was requested and by whom, its status, and once
 * finished the number of records, the size and the date it is kept until,
 * with a Download button (saves the ZIP and opens the share sheet) when the
 * backend says it is `downloadable`. A failed export shows its error.
 */
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import {
  isPreparing,
  useDownloadDataExport,
  type DataExport,
} from "@/hooks/resources/prod/owner/DataExports.r";
import { formatDate, formatDateTime, formatNumber } from "@/lib/format";
import { statusTone } from "@/lib/invoiceStatus";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

const humanize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/[_-]+/g, " ");
const size = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${formatNumber(bytes / 1024 / 1024, 1)} MB`
    : `${formatNumber(bytes / 1024, 0)} KB`;

export function ExportRow({ item }: { item: DataExport }) {
  const { spacing } = useTheme();
  const download = useDownloadDataExport();
  const records = item.row_counts
    ? Object.values(item.row_counts).reduce((a, b) => a + b, 0)
    : 0;

  return (
    <Card padding={spacing.md} style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text size="sm" semibold>
            {formatDateTime(item.created_at)}
          </Text>
          <Text size="xs" dim>
            {item.requested_by}
          </Text>
        </View>
        <Badge
          label={humanize(item.status)}
          tone={item.error ? "error" : isPreparing(item) ? "neutral" : statusTone(item.status)}
        />
      </View>
      {item.downloadable ? (
        <Text size="sm" dim>
          {formatNumber(records, 0)} records · {size(item.size_bytes)} · available until{" "}
          {formatDate(item.expires_at)}
        </Text>
      ) : null}
      {item.error ? (
        <Text size="sm" dim>
          {item.error}
        </Text>
      ) : null}
      {item.downloadable ? (
        <View style={{ flexDirection: "row" }}>
          <Button
            title="Download"
            leftIcon="download-outline"
            size="sm"
            fullWidth={false}
            loading={download.isPending}
            onPress={() =>
              download.mutate({
                id: item.id,
                fileName: `export-${item.created_at.slice(0, 10)}.zip`,
              })
            }
          />
        </View>
      ) : null}
    </Card>
  );
}
