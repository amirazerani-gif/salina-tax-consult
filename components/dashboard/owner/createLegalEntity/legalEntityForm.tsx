/**
 * components/dashboard/owner/createLegalEntity/legalEntityForm.tsx
 * The legal entity form shared by "Add legal entity" and "Edit": react-hook-
 * form with the zod schema (schema.ts), the fields in the web app's order and
 * the Save / Cancel buttons. The "Make this the default seller" switch is
 * hidden for the entity that already is the default.
 *
 *   <LegalEntityForm emirates={meta.emirates} />                 create
 *   <LegalEntityForm emirates={…} entity={entity} />             edit
 *
 * Saving works as in the customer form: create posts, edit puts, the form
 * closes, and a 422 puts each message on its field.
 */
import { FormError } from "@/components/auth/formError";
import {
  createFormFields,
  setServerErrors,
} from "@/components/dashboard/owner/formFields";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  useCreateLegalEntity,
  useUpdateLegalEntity,
  type LegalEntity,
} from "@/hooks/resources/prod/owner/LegalEntities.r";
import { useTheme } from "@/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import React, { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { View } from "react-native";
import {
  legalEntityDefaults,
  legalEntityDefaultsFrom,
  legalEntitySchema,
  toLegalEntityBody,
  type LegalEntityFormValues,
} from "./schema";

const F = createFormFields<LegalEntityFormValues>();

export function LegalEntityForm({
  emirates,
  entity,
}: {
  emirates: string[];
  entity?: LegalEntity;
}) {
  const { spacing } = useTheme();
  const editing = !!entity;

  const form = useForm<LegalEntityFormValues>({
    resolver: zodResolver(legalEntitySchema),
    defaultValues: entity ? legalEntityDefaultsFrom(entity) : legalEntityDefaults(),
  });
  const create = useCreateLegalEntity();
  const update = useUpdateLegalEntity();
  const [formError, setFormError] = useState<string | null>(null);
  const saving = create.isPending || update.isPending;

  const done = (message: string) => {
    toast.success(message);
    router.back();
  };

  const save = form.handleSubmit((values) => {
    setFormError(null);
    const body = toLegalEntityBody(values);
    const onError = (e: unknown) => setFormError(setServerErrors(form, e));
    if (entity) {
      update.mutate(
        { params: { path: { legalEntity: entity.id } }, body },
        { onSuccess: (res) => done(res.message ?? "Saved"), onError },
      );
    } else {
      create.mutate(
        { body },
        { onSuccess: (res) => done(res.message ?? "Added"), onError },
      );
    }
  });

  return (
    <FormProvider {...form}>
      <View style={{ gap: spacing.md }}>
        <F.Input name="legal_name" label="Registered legal name" />
        <F.Input name="trade_name" label="Trade name (optional)" />
        <F.Input name="trade_licence_number" label="Trade licence number" />
        <F.Input
          name="trn"
          label="Tax Registration Number"
          keyboardType="number-pad"
        />
        <F.Select
          name="emirate"
          label="Emirate"
          clearable
          options={emirates.map((e) => ({ value: e, label: e }))}
        />
        <F.Input name="address_line" label="Address" />
        <F.Input name="city" label="City" />
        {entity?.is_default ? null : (
          <F.Checkbox name="make_default" label="Make this the default seller" />
        )}

        <View style={{ gap: spacing.sm }}>
          <FormError message={formError} />
          <Button
            title={editing ? "Save changes" : "Save"}
            size="lg"
            loading={saving}
            loadingTitle="Saving…"
            onPress={() => void save()}
          />
          <Button
            title="Cancel"
            size="lg"
            variant="outline"
            disabled={saving}
            onPress={() => router.back()}
          />
        </View>
      </View>
    </FormProvider>
  );
}
