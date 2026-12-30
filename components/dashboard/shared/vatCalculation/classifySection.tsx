/**
 * components/dashboard/shared/vatCalculation/classifySection.tsx
 * "Classify unclassified lines": gives every line of one side that
 * has no VAT treatment the chosen one, with the reason when the treatment
 * needs one. For drafts the person can manage; the backend's message is
 * shown if nothing matched.
 */
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import {
  useClassifyVatLines,
  useVatOptions,
  type VatCalculationView,
} from "@/hooks/resources/prod/Vat.r";
import { treatmentOptions } from "@/lib/vatTreatments";
import { useTheme } from "@/theme";
import React, { useState } from "react";

export function ClassifySection({ calc }: { calc: VatCalculationView }) {
  const { theme } = useTheme();
  const options = useVatOptions();
  const classify = useClassifyVatLines();
  const [kind, setKind] = useState<"sales" | "purchases">("sales");
  const [code, setCode] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();

  if (!calc.can_manage || !calc.is_draft || calc.totals.counts.lines === 0) return null;

  return (
    <SectionCard
      title="Classify unclassified lines"
      description="Lines without VAT and without a treatment cannot be guessed: they may be zero-rated, exempt or out of scope. Choose the treatment that applies and give the reason. A free zone alone is not a reason."
    >
      <Select
        label="In"
        value={kind}
        onChange={(v) => {
          setKind(v === "purchases" ? "purchases" : "sales");
          setCode(null);
        }}
        options={[
          { value: "sales", label: "Sales" },
          { value: "purchases", label: "Purchases" },
        ]}
      />
      <Select
        label="Treatment"
        value={code}
        options={treatmentOptions(options.data, kind)}
        onChange={setCode}
        placeholder="Choose..."
      />
      <Input label="Reason" placeholder="e.g. Export of goods, Art. 30" value={reason} onChangeText={setReason} />
      {error ? (
        <Text size="sm" style={{ color: theme.error }}>
          {error}
        </Text>
      ) : null}
      <Button
        title="Apply"
        disabled={!code || !reason.trim()}
        loading={classify.isPending}
        onPress={() => {
          setError(undefined);
          classify.mutate(
            {
              params: { path: { calculation: calc.id } },
              body: { kind, treatment_code: code ?? "", reason: reason.trim() },
            },
            {
              onSuccess: (res) => {
                toast.success(res.message ?? "Treatment applied");
                setReason("");
              },
              onError: (e) => setError((e as { message?: string }).message ?? "Could not apply"),
            },
          );
        }}
      />
    </SectionCard>
  );
}
