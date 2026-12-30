/**
 * components/dashboard/shared/vatCalculation/filesSection.tsx
 * "Uploaded files": each imported file with its side, line and error counts and
 * date, its "Validation report" and, on a draft, "Remove" (takes the file and
 * every line from it out of the calculation).
 */
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import {
  useDiscardVatImport,
  useDownloadVatFile,
  type VatCalculationView,
} from "@/hooks/resources/prod/Vat.r";
import { formatDate } from "@/lib/format";
import { CONTROL_BORDER, useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export function FilesSection({ calc }: { calc: VatCalculationView }) {
  const { theme, spacing } = useTheme();
  const download = useDownloadVatFile();
  const remove = useDiscardVatImport();
  const [removing, setRemoving] = useState<string | null>(null);
  // The file still waiting to be confirmed is shown in its own card above.
  const files = calc.batches.filter((b) => b.status === "imported");
  const canRemove = calc.can_import && calc.is_draft;

  return (
    <SectionCard title="Uploaded files">
      {files.length === 0 ? (
        <Text size="sm" dim>
          No files uploaded yet.
        </Text>
      ) : (
        files.map((b) => (
          <View
            key={b.id}
            style={{ gap: 2, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: theme.border }}
          >
            <Text size="sm" semibold>
              {b.name}
            </Text>
            <Text size="xs" dim>
              {b.kind === "sales" ? "Sales" : "Purchases"} · {b.rows} lines · {b.errors} errors ·{" "}
              {formatDate(b.uploaded_at)}
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, paddingTop: spacing.sm }}>
              <Button
                title="Validation report"
                leftIcon="download-outline"
                variant="outline"
                size="sm"
                fullWidth={false}
                loading={
                  download.isPending &&
                  download.variables?.what === "validation" &&
                  download.variables.batch === b.id
                }
                onPress={() =>
                  download.mutate({ what: "validation", id: calc.id, batch: b.id, name: b.name })
                }
              />
              {canRemove ? (
                <Button
                  title="Remove"
                  leftIcon="trash-outline"
                  variant="ghost"
                  labelColor={theme.error}
                  style={{ borderWidth: CONTROL_BORDER, borderColor: theme.error }}
                  size="sm"
                  fullWidth={false}
                  onPress={() => setRemoving(b.id)}
                />
              ) : null}
            </View>
          </View>
        ))
      )}
      <ConfirmModal
        visible={!!removing}
        title="Remove this file?"
        message="The file and every line from it are removed from the calculation."
        confirmLabel="Remove"
        destructive
        loading={remove.isPending}
        onClose={() => setRemoving(null)}
        onConfirm={() =>
          remove.mutate(
            { params: { path: { calculation: calc.id, batch: removing ?? "" } } },
            { onSuccess: () => setRemoving(null) },
          )
        }
      />
    </SectionCard>
  );
}
