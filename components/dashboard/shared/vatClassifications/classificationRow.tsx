/**
 * components/dashboard/shared/vatClassifications/classificationRow.tsx
 * One classification: the name (and TRN), customer or supplier, the treatment
 * with its reason, and for someone who can manage them a switch to stop or
 * resume applying it and a delete button (asks first).
 */
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import {
  useDeleteVatClassification,
  useUpdateVatClassification,
  useVatOptions,
  type VatClassification, type VatClassificationBody } from "@/hooks/resources/prod/Vat.r";
import { treatmentName } from "@/lib/vatTreatments";
import { CONTROL_BORDER, useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export function ClassificationRow({
  item,
  canManage,
}: {
  item: VatClassification;
  canManage: boolean;
}) {
  const { theme, spacing } = useTheme();
  const options = useVatOptions();
  const update = useUpdateVatClassification();
  const remove = useDeleteVatClassification();
  const [confirm, setConfirm] = useState(false);

  return (
    <Card padding={spacing.md} style={{ gap: spacing.sm, opacity: item.is_active ? 1 : 0.6 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text semibold>{item.name}</Text>
          {item.trn ? (
            <Text size="xs" dim>
              TRN {item.trn}
            </Text>
          ) : null}
        </View>
        <Badge
          label={item.party_type === "supplier" ? "Supplier" : "Customer"}
          tone="neutral"
        />
      </View>
      <Text size="sm">
        {treatmentName(options.data, item.treatment_code)}
        {item.recoverable_percent ? ` · ${item.recoverable_percent}% recoverable` : ""}
      </Text>
      <Text size="sm" dim>
        {item.reason}
      </Text>
      {canManage ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: spacing.md,
          }}
        >
          <Switch
            label="Applied to new files"
            value={item.is_active}
            onValueChange={(is_active) =>
              update.mutate({
                params: { path: { classification: item.id } },
                body: {
                  party_type: item.party_type as VatClassificationBody["party_type"],
                  name: item.name,
                  trn: item.trn ?? undefined,
                  treatment_code: item.treatment_code,
                  recoverable_percent: item.recoverable_percent
                    ? Number(item.recoverable_percent)
                    : undefined,
                  reason: item.reason,
                  is_active,
                },
              })
            }
          />
          <Button
            title="Delete"
            variant="ghost"
            labelColor={theme.error}
            style={{ borderWidth: CONTROL_BORDER, borderColor: theme.error }}
            size="sm"
            fullWidth={false}
            onPress={() => setConfirm(true)}
          />
        </View>
      ) : null}
      <ConfirmModal
        visible={confirm}
        title="Delete classification"
        message={`Delete the classification for ${item.name}? Files uploaded before it keep their treatment.`}
        confirmLabel="Delete"
        destructive
        loading={remove.isPending}
        onClose={() => setConfirm(false)}
        onConfirm={() =>
          remove.mutate(
            { params: { path: { classification: item.id } } },
            { onSuccess: () => setConfirm(false), onError: () => setConfirm(false) },
          )
        }
      />
    </Card>
  );
}
