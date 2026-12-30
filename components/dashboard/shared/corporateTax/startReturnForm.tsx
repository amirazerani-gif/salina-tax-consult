import { FormError } from "@/components/auth/formError";
import { createDateField } from "@/components/dashboard/shared/dateFormField";
import { createFormFields, setServerErrors } from "@/components/dashboard/shared/formFields";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useCreateTaxReturn } from "@/hooks/resources/prod/Tax.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { useTheme } from "@/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import React, { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { View } from "react-native";
import { z } from "zod";

const schema = z.object({
  period_start: z.string().min(1, "Choose the first day"),
  period_end: z.string().min(1, "Choose the last day"),
  title: z.string().trim(),
  legal_entity_id: z.string(),
});
type Values = z.infer<typeof schema>;
const empty: Values = { period_start: "", period_end: "", title: "", legal_entity_id: "" };
const F = createFormFields<Values>();
const D = createDateField<Values>();

export function StartReturnForm({
  legalEntities,
}: {
  legalEntities: { id: string; name: string }[];
}) {
  const { spacing } = useTheme();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: empty });
  const create = useCreateTaxReturn();
  const [formError, setFormError] = useState<string | null>(null);

  const start = form.handleSubmit((v) => {
    setFormError(null);
    create.mutate(
      {
        body: {
          period_start: v.period_start,
          period_end: v.period_end,
          title: v.title || undefined,
          legal_entity_id: v.legal_entity_id || undefined,
        },
      },
      {
        onSuccess: (res) => {
          toast.success(res.message ?? "Tax return started");
          form.reset(empty);
          router.push({ pathname: dashboardPath("taxReturn/[id]"), params: { id: res.data.id } });
        },
        onError: (e) => setFormError(setServerErrors(form, e)),
      },
    );
  });

  return (
    <SectionCard
      title="Start a tax return"
      description="Choose the tax period. On the next screen you fill in the figures from your financial statements, the tax summary and the declaration."
    >
      <FormProvider {...form}>
        <View style={{ gap: spacing.md }}>
          <D name="period_start" label="Period from" />
          <D name="period_end" label="Period to" />
          <F.Input name="title" label="Name (optional)" placeholder="e.g. FY 2026" />
          <F.Select
            name="legal_entity_id"
            label="Legal entity (optional)"
            clearable
            placeholder="Not specified"
            options={legalEntities.map((e) => ({ value: e.id, label: e.name }))}
          />
          <FormError message={formError} />
          <Button title="Start tax return" loading={create.isPending} onPress={start} />
        </View>
      </FormProvider>
    </SectionCard>
  );
}
