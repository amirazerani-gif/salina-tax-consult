/**
 * components/dashboard/shared/organizationSetup/createOrganizationForm.tsx
 * The form on the setup screen: organization name, registered legal name,
 * TRN (optional) and emirate (optional), then "Create organization".
 * react-hook-form + zod (schema.ts). The backend creates the organization
 * and its first legal entity, makes the user its owner and makes it the
 * current organization; on success /me refreshes and the dashboard gate
 * lets the user through. A 422 puts each message on its field; a message
 * with no field shows above the button.
 */
import { FormError } from "@/components/auth/formError";
import {
  createFormFields,
  setServerErrors,
} from "@/components/dashboard/shared/formFields";
import { Button } from "@/components/ui/button";
import { useMeta } from "@/hooks/resources/prod/Meta.r";
import { useCreateOrganization } from "@/hooks/resources/prod/Organizations.r";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import {
  organizationDefaults,
  organizationSchema,
  toOrganizationBody,
  type OrganizationFormValues,
} from "./schema";

const F = createFormFields<OrganizationFormValues>();

export function CreateOrganizationForm() {
  const { data: meta } = useMeta();
  const create = useCreateOrganization();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<OrganizationFormValues>({
    resolver: zodResolver(organizationSchema),
    defaultValues: organizationDefaults,
  });

  const submit = form.handleSubmit((values) => {
    setFormError(null);
    create.mutate(
      { body: toOrganizationBody(values) },
      { onError: (e) => setFormError(setServerErrors(form, e)) },
    );
  });

  return (
    <FormProvider {...form}>
      <F.Input
        name="name"
        label="Organization name"
        placeholder="Acme Trading"
        size="lg"
      />
      <F.Input
        name="legal_name"
        label="Registered legal name"
        placeholder="Acme Trading LLC"
        hint="As shown on your trade licence."
        size="lg"
      />
      <F.Input
        name="trn"
        label="Tax Registration Number (optional)"
        placeholder="15 digits"
        keyboardType="number-pad"
        maxLength={15}
        size="lg"
      />
      <F.Select
        name="emirate"
        label="Emirate (optional)"
        placeholder="Select…"
        clearable
        options={(meta?.emirates ?? []).map((e) => ({ value: e, label: e }))}
      />
      <FormError message={formError} />
      <Button
        title="Create organization"
        size="lg"
        loading={create.isPending}
        loadingTitle="Creating…"
        onPress={() => void submit()}
      />
    </FormProvider>
  );
}
