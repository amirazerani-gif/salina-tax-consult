/**
 * components/dashboard/shared/vat/templatesCard.tsx
 * "1. Download the template": one row for sales and one for purchases, each
 * with Excel and CSV. A tap downloads the file and opens the share sheet.
 * The limits (rows, MB) come from the list's `meta.limits`.
 */
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useDownloadVatFile } from "@/hooks/resources/prod/Vat.r";
import { formatNumber } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

const KINDS = [
  { kind: "sales", label: "Sales invoices" },
  { kind: "purchases", label: "Purchase invoices" },
] as const;

export function TemplatesCard({
  limits,
}: {
  limits?: { max_file_mb: number; max_rows: number };
}) {
  const { spacing } = useTheme();
  const download = useDownloadVatFile();
  const busy = download.isPending ? download.variables : undefined;

  return (
    <SectionCard
      title="1. Download the template"
      description={`Fill one file for sales and one for purchases. Each template has an example sheet and instructions for every column.${
        limits
          ? ` Up to ${formatNumber(limits.max_rows, 0)} lines and ${limits.max_file_mb} MB per file.`
          : ""
      }`}
    >
      {KINDS.map(({ kind, label }) => (
        <View
          key={kind}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: spacing.sm,
          }}
        >
          <Text size="sm" medium style={{ flex: 1 }}>
            {label}
          </Text>
          {(["xlsx", "csv"] as const).map((format) => (
            <Button
              key={format}
              title={format === "xlsx" ? "Excel" : "CSV"}
              leftIcon="download-outline"
              variant="outline"
              size="sm"
              fullWidth={false}
              loading={
                busy?.what === "template" &&
                busy.kind === kind &&
                busy.format === format
              }
              onPress={() => download.mutate({ what: "template", kind, format })}
            />
          ))}
        </View>
      ))}
    </SectionCard>
  );
}
