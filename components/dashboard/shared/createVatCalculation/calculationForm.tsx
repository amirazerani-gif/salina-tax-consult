/**
 * components/dashboard/shared/createVatCalculation/calculationForm.tsx
 * "2. Start a calculation for a period": the period (from, to), an optional
 * name and an optional legal entity. Creating opens the new calculation,
 * where the files are uploaded. A 422 lands on its field (a period that ends
 * before it starts); other failures toast.
 */
import { FormError } from "@/components/auth/formError";
import { createDateField } from "@/components/dashboard/shared/dateFormField";
import {
  createFormFields,
  setServerErrors,
} from "@/components/dashboard/shared/formFields";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useCreateVatCalculation } from "@/hooks/resources/prod/Vat.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { useTheme } from "@/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import React, { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { View } from "react-native";
import {
  toVatCalculationBody,
  vatCalculationDefaults,
  vatCalculationSchema,
  type VatCalculationValues,
} from "./schema";

const F = createFormFields<VatCalculationValues>();
const D = createDateField<VatCalculationValues>();

export function CalculationForm({
  legalEntities,
}: {
  legalEntities: { id: string; name: string }[];
}) {
  const { spacing } = useTheme();
  const form = useForm<VatCalculationValues>({
    resolver: zodResolver(vatCalculationSchema),
    defaultValues: vatCalculationDefaults(),
  });
  const create = useCreateVatCalculation();
  const [formError, setFormError] = useState<string | null>(null);

  const save = form.handleSubmit((values) => {
    setFormError(null);
    create.mutate(
      { body: toVatCalculationBody(values) },
      {
        onSuccess: (res) => {
          toast.success(res.message ?? "Calculation created");
          form.reset(vatCalculationDefaults());
          router.push({
            pathname: dashboardPath("vatCalculation/[id]"),
            params: { id: res.data.id },
          });
        },
        onError: (e) => setFormError(setServerErrors(form, e)),
      },
    );
  });

  return (
    <SectionCard title="2. Start a calculation for a period">
      <FormProvider {...form}>
        <View style={{ gap: spacing.md }}>
          <D name="period_start" label="Period from" />
          <D name="period_end" label="Period to" />
          <F.Input name="title" label="Name (optional)" placeholder="e.g. Q3 2026 VAT" />
          <F.Select
            name="legal_entity_id"
            label="Legal entity (optional)"
            clearable
            placeholder="Not specified"
            options={legalEntities.map((e) => ({ value: e.id, label: e.name }))}
          />
          <FormError message={formError} />
          <Button title="Create calculation" loading={create.isPending} onPress={save} />
        </View>
      </FormProvider>
    </SectionCard>
  );
}
