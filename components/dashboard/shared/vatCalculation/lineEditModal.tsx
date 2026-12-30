/**
 * components/dashboard/shared/vatCalculation/lineEditModal.tsx
 * Correct one imported line. One field per column of its side's template (from
 * GET /vat/options → columns), filled with what the line holds (`input`); VAT
 * treatment is chosen from the list. Only changed values are sent. The line
 * is calculated again, and problems the backend finds (422) show under the
 * form.
 */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useUpdateVatLine,
  useVatOptions,
  type VatCalculationView,
  type VatLine,
} from "@/hooks/resources/prod/Vat.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { ScrollView, View } from "react-native";

type Values = Record<string, string>;

function initial(line: VatLine): Values {
  const input = line.input as unknown as Record<string, string | null | undefined>;
  const out: Values = {};
  for (const [k, v] of Object.entries(input)) out[k] = v ?? "";
  return out;
}

export function LineEditModal({
  calc,
  line,
  visible,
  onClose,
}: {
  calc: VatCalculationView;
  line: VatLine;
  visible: boolean;
  onClose: () => void;
}) {
  const { theme, spacing } = useTheme();
  const options = useVatOptions();
  const update = useUpdateVatLine();
  const [values, setValues] = useState<Values>(() => initial(line));
  const [error, setError] = useState<string>();

  const side = line.kind === "purchases" ? "purchases" : "sales";
  const columns = options.data?.columns[side] ?? [];
  const treatments = (options.data?.treatments ?? []).filter(
    (t) => /both|all/i.test(t.applies_to) || t.applies_to.toLowerCase().includes(side),
  );

  function save() {
    setError(undefined);
    const original = initial(line);
    const changed: Values = {};
    for (const c of columns) {
      if ((values[c.key] ?? "") !== (original[c.key] ?? "")) changed[c.key] = values[c.key] ?? "";
    }
    if (Object.keys(changed).length === 0) return onClose();
    update.mutate(
      {
        params: { path: { calculation: calc.id, line: line.id } },
        body: { input: changed } as never,
      },
      {
        onSuccess: (res) => {
          toast.success((res as { message?: string }).message ?? "Line updated");
          onClose();
        },
        onError: (e) => setError((e as { message?: string }).message ?? "Could not save"),
      },
    );
  }

  return (
    <Modal
      variant="fullscreen"
      visible={visible}
      onClose={onClose}
      title={`Correct ${line.invoice_number || `row ${line.row}`}`}
    >
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: spacing.md }}>
        {columns.map((c) =>
          c.key === "vat_treatment" ? (
            <Select
              key={c.key}
              label={c.label}
              value={values[c.key] || null}
              options={treatments.map((t) => ({ value: t.name, label: t.name }))}
              onChange={(v) => setValues((s) => ({ ...s, [c.key]: v ?? "" }))}
              placeholder="Choose a treatment"
            />
          ) : (
            <Input
              key={c.key}
              label={c.label}
              value={values[c.key] ?? ""}
              onChangeText={(t) => setValues((s) => ({ ...s, [c.key]: t }))}
              autoCapitalize="none"
              autoCorrect={false}
            />
          ),
        )}
        {error ? (
          <Text size="sm" style={{ color: theme.error }}>
            {error}
          </Text>
        ) : null}
        <View style={{ gap: spacing.sm }}>
          <Button title="Save changes" loading={update.isPending} onPress={save} />
          <Button title="Cancel" variant="outline" onPress={onClose} />
        </View>
      </ScrollView>
    </Modal>
  );
}
