/**
 * components/dashboard/owner/invoiceDetails/versionsSection.tsx
 * The document's finalised versions: number, who made it and when, its
 * SHA-256 hash, and "Download JSON", which saves that version's JSON and opens
 * the share sheet (useDownloadInvoiceVersion). A version whose hash no longer
 * matches (`intact` false) is flagged.
 *
 * The download passes the version `id`. If the backend wants the number, see
 * the note on useDownloadInvoiceVersion.
 */
import { TextLink } from "@/components/auth/textLink";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import {
  useDownloadInvoiceVersion,
  type Invoice,
  type InvoiceVersion,
} from "@/hooks/resources/prod/owner/Invoices.r";
import { formatDateTime } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function VersionsSection({
  invoice,
  versions,
}: {
  invoice: Invoice;
  versions: InvoiceVersion[];
}) {
  const { theme, spacing } = useTheme();
  const download = useDownloadInvoiceVersion();
  if (versions.length === 0) return null;

  return (
    <View style={{ gap: spacing.sm }}>
      <Text semibold>Versions</Text>
      {versions.map((v) => (
        <Card key={v.id} padding={spacing.md} style={{ gap: spacing.xs }}>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}
          >
            <Text semibold>Version {v.version_number}</Text>
            <TextLink
              size="sm"
              disabled={download.isPending}
              onPress={() =>
                download.mutate({
                  invoiceId: invoice.id,
                  version: v.id,
                  fileName: `${invoice.invoice_number ?? invoice.id}-v${v.version_number}.json`,
                })
              }
            >
              {download.isPending ? "Preparing…" : "Download JSON"}
            </TextLink>
          </View>
          <Text size="xs" dim>
            {formatDateTime(v.created_at)} · {v.created_by}
          </Text>
          <Text size="xs" dim selectable>
            SHA-256 {v.payload_hash}
          </Text>
          {!v.intact ? (
            <Text size="xs" style={{ color: theme.error }}>
              This version no longer matches its hash.
            </Text>
          ) : null}
        </Card>
      ))}
    </View>
  );
}
