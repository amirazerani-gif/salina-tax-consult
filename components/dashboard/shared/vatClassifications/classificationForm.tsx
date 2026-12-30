/**
 * components/dashboard/shared/vatClassifications/classificationForm.tsx
 * "Add a classification": customer or supplier, name, optional TRN, the VAT
 * treatment (the choices follow the side picked), the recoverable percentage
 * for suppliers, and the reason. Matching later is by TRN, or by name when
 * there is none. Server errors land on their fields.
 */
import { FormError } from "@/components/auth/formError";
import {
  createFormFields,
  setServerErrors,
} from "@/components/dashboard/shared/formFields";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  useCreateVatClassification,
  useVatOptions,
} from "@/hooks/resources/prod/Vat.r";
import { treatmentOptions } from "@/lib/vatTreatments";
import { useTheme } from "@/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { View } from "react-native";
import {
  classificationDefaults,
  classificationSchema,
  toClassificationBody,
  type ClassificationValues,
} from "./schema";

const F = createFormFields<ClassificationValues>();

export function ClassificationForm() {
  const { spacing } = useTheme();
  const options = useVatOptions();
  const form = useForm<ClassificationValues>({
    resolver: zodResolver(classificationSchema),
    defaultValues: classificationDefaults(),
  });
  const partyType = useWatch({ control: form.control, name: "party_type" });
  const create = useCreateVatClassification();
  const [formError, setFormError] = useState<string | null>(null);

  const save = form.handleSubmit((values) => {
    setFormError(null);
    create.mutate(
      { body: toClassificationBody(values) },
      {
        onSuccess: (res) => {
          toast.success(res.message ?? "Classification added");
          form.reset(classificationDefaults());
        },
        onError: (e) => setFormError(setServerErrors(form, e)),
      },
    );
  });

  return (
    <SectionCard title="Add a classification">
      <FormProvider {...form}>
        <View style={{ gap: spacing.md }}>
          <F.Select
            name="party_type"
            label="Applies to"
            options={[
              { value: "customer", label: "Customer (sales)" },
              { value: "supplier", label: "Supplier (purchases)" },
            ]}
          />
          <F.Input name="name" label="Name" />
          <F.Input name="trn" label="TRN (optional)" keyboardType="number-pad" />
          <F.Select
            name="treatment_code"
            label="VAT treatment"
            placeholder="Choose…"
            options={treatmentOptions(
              options.data,
              partyType === "supplier" ? "purchases" : "sales",
            )}
          />
          {partyType === "supplier" ? (
            <F.Input
              name="recoverable_percent"
              label="Recoverable % (optional)"
              keyboardType="decimal-pad"
            />
          ) : null}
          <F.TextArea
            name="reason"
            label="Reason"
            rows={3}
            placeholder="e.g. Exports only: zero-rated under Article 45 of the Decree-Law"
          />
          <FormError message={formError} />
          <Button title="Add" loading={create.isPending} onPress={save} />
        </View>
      </FormProvider>
    </SectionCard>
  );
}
