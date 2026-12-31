/** "Update and resubmit", when the team asked for changes (`can_resubmit`). */
import { isApiError } from "@/api/errors";
import { FormError } from "@/components/auth/formError";
import { CategoriesField } from "@/components/auth/providerRegister/categoriesField";
import { DocumentsField, emptyDocument, type DocumentRow } from "@/components/auth/providerRegister/documentsField";
import { ProfessionalFields } from "@/components/auth/providerRegister/professionalFields";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/components/ui/toast";
import { useProviderOptions, useResubmitRegistration, type Registration } from "@/hooks/resources/prod/Provider.r";
import React, { useState } from "react";

export function ResubmitForm({ registration }: { registration: Registration }) {
  const { data: options } = useProviderOptions();
  const resubmit = useResubmitRegistration();
  const { service_categories, ...fields } = registration.fields;
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v == null ? "" : String(v)])),
  );
  const [categories, setCategories] = useState(service_categories);
  const [documents, setDocuments] = useState<DocumentRow[]>([emptyDocument(0)]);
  const [declared, setDeclared] = useState(false);
  const errors = isApiError(resubmit.error) ? resubmit.error.fieldErrors : {};
  if (!options) return null;

  return (
    <SectionCard title="Update and resubmit" description="Change what the team asked for. New documents are optional; the ones already sent are kept.">
      <ProfessionalFields values={values} set={(key) => (v) => setValues((s) => ({ ...s, [key]: v ?? "" }))} errors={errors} emirates={options.emirates} />
      <CategoriesField options={options.categories} value={categories} onChange={setCategories} error={errors.service_categories} />
      <DocumentsField value={documents} onChange={setDocuments} kinds={options.document_kinds} maxMb={options.upload.max_mb} />
      <Checkbox label="I confirm that this information and these documents are true and complete, and that I am entitled to provide these services." checked={declared} onChange={setDeclared} />
      <FormError message={resubmit.error ? Object.values(errors)[0] ?? resubmit.error.message : null} />
      <Button
        title="Resubmit registration"
        disabled={!declared || !categories.length}
        loading={resubmit.isPending}
        onPress={() =>
          resubmit.mutate(
            {
              fields: { ...values, declaration: "1" },
              categories,
              documents: documents.flatMap(({ kind, file }) => (file ? [{ kind, file }] : [])),
            },
            { onSuccess: () => toast.success("Registration resubmitted") },
          )
        }
      />
    </SectionCard>
  );
}
