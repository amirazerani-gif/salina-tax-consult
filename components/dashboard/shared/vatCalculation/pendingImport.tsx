/**
 * components/dashboard/shared/vatCalculation/pendingImport.tsx
 * A checked file waiting to be confirmed: how many rows are fine, need review
 * or have errors, the first problem lines, the validation report to download,
 * the declaration the person must tick, and Confirm / Discard. Rows with
 * errors are not imported (the backend decides); a file with no usable rows
 * cannot be confirmed.
 */
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useConfirmVatImport,
  useDiscardVatImport,
  useDownloadVatFile,
  useVatOptions,
  type VatCalculationView,
  type VatPending,
} from "@/hooks/resources/prod/Vat.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export function PendingImport({
  calc,
  pending,
}: {
  calc: VatCalculationView;
  pending: VatPending;
}) {
  const { theme, spacing } = useTheme();
  const options = useVatOptions();
  const confirm = useConfirmVatImport();
  const discard = useDiscardVatImport();
  const download = useDownloadVatFile();
  const [agreed, setAgreed] = useState(false);
  const [askDiscard, setAskDiscard] = useState(false);
  const path = { params: { path: { calculation: calc.id, batch: pending.id } } };
  const problems = pending.lines.filter((l) => l.flags.length > 0).slice(0, 8);

  return (
    <SectionCard
      title={`Checked: ${pending.name}`}
      description={`${pending.kind === "sales" ? "Sales" : "Purchases"} file, ${pending.rows} rows`}
    >
      <View style={{ flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" }}>
        <Badge label={`${pending.ok} ok`} tone="success" />
        <Badge label={`${pending.review} to review`} tone="warning" />
        <Badge label={`${pending.errors} errors`} tone="error" />
        {pending.flags.outside_period > 0 ? (
          <Badge label={`${pending.flags.outside_period} outside period`} tone="warning" />
        ) : null}
      </View>

      {problems.map((l) => (
        <View
          key={l.id}
          style={{
            gap: 2,
            paddingTop: spacing.sm,
            borderTopWidth: 1,
            borderTopColor: theme.border,
          }}
        >
          <Text size="sm" semibold>
            Row {l.row} · {l.invoice_number || l.party_name}
          </Text>
          {l.flags.map((f) => (
            <Text
              key={f.code}
              size="xs"
              style={{ color: f.level === "error" ? theme.error : theme.warning }}
            >
              {f.message}
            </Text>
          ))}
        </View>
      ))}

      <Button
        title="Download validation report"
        leftIcon="download-outline"
        variant="outline"
        loading={download.isPending}
        onPress={() =>
          download.mutate({
            what: "validation",
            id: calc.id,
            batch: pending.id,
            name: pending.name,
          })
        }
      />

      {calc.can_import ? (
        <>
          {options.data?.declaration ? (
            <Checkbox checked={agreed} onChange={setAgreed} label={options.data.declaration} />
          ) : null}
          <Button
            title="Confirm import"
            disabled={!agreed && !!options.data?.declaration}
            loading={confirm.isPending}
            onPress={() =>
              confirm.mutate(
                { ...path, body: { declaration: agreed } },
                { onSuccess: (res) => toast.success(res.message ?? "File imported") },
              )
            }
          />
          <Button
            title="Discard"
            variant="outline"
            loading={discard.isPending}
            onPress={() => setAskDiscard(true)}
          />
          <ConfirmModal
            visible={askDiscard}
            title="Discard this file?"
            message="Nothing from it is added to the calculation."
            confirmLabel="Discard"
            destructive
            loading={discard.isPending}
            onClose={() => setAskDiscard(false)}
            onConfirm={() =>
              discard.mutate(path, { onSuccess: () => setAskDiscard(false) })
            }
          />
        </>
      ) : null}
    </SectionCard>
  );
}
