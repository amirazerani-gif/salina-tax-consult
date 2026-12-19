/**
 * components/dashboard/shared/createInvoice/invoiceForm.tsx
 * The invoice form itself, shared by "New invoice" and "Edit": react-hook-form
 * with the zod schema (schema.ts), the sections (document, lines, notes) and
 * the Save draft / Cancel buttons.
 *
 *   <InvoiceForm options={…} />                   create
 *   <InvoiceForm options={…} invoice={invoice} /> edit this draft
 *
 * Saving: create posts, then opens the new document (replacing the form, so
 * back returns to the list); edit puts, then goes back to the document. A 422
 * puts each server message on its field (paths such as `lines.0.description`
 * map one to one onto the form); a message with no field shows above the
 * buttons. Other failures toast.
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { inlineErrors, FormError } from "@/components/auth/formError";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  useCreateInvoice,
  useUpdateInvoice,
  type Invoice,
  type InvoiceFormOptions,
} from "@/hooks/resources/prod/Invoices.r";
import { useTheme } from "@/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import React, { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { View } from "react-native";
import { DocumentSection } from "./documentSection";
import { TextAreaField } from "./fields";
import { LinesSection } from "./linesSection";
import {
  defaultsForCreate,
  defaultsFromInvoice,
  invoiceSchema,
  toRequestBody,
  type InvoiceFormValues,
} from "./schema";

export function InvoiceForm({
  options,
  invoice,
}: {
  options: InvoiceFormOptions;
  invoice?: Invoice;
}) {
  const { spacing } = useTheme();
  const editing = !!invoice;
  const isCreditNote = !!invoice?.original_invoice;

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: invoice ? defaultsFromInvoice(invoice) : defaultsForCreate(options),
  });
  const create = useCreateInvoice();
  const update = useUpdateInvoice();
  const [formError, setFormError] = useState<string | null>(null);
  const saving = create.isPending || update.isPending;

  /** Puts the server's field messages on the form; returns true if any matched a field. */
  const applyServerErrors = (error: unknown) => {
    const { fields, general } = inlineErrors(error);
    const keys = Object.keys(fields);
    keys.forEach((key) =>
      form.setError(key as never, { type: "server", message: fields[key] }),
    );
    setFormError(general ?? (keys.length ? "Please fix the highlighted fields." : null));
  };

  const save = form.handleSubmit((values) => {
    setFormError(null);
    const body = toRequestBody(values, isCreditNote);
    if (invoice) {
      update.mutate(
        { params: { path: { invoice: invoice.id } }, body },
        {
          onSuccess: () => {
            toast.success("Saved");
            router.back();
          },
          onError: applyServerErrors,
        },
      );
    } else {
      create.mutate(
        { body },
        {
          onSuccess: (res) => {
            toast.success("Draft saved", res.message);
            router.replace({
              pathname: dashboardPath("invoiceDetails/[id]"),
              params: { id: res.data.invoice.id },
            });
          },
          onError: applyServerErrors,
        },
      );
    }
  });

  return (
    <FormProvider {...form}>
      <View style={{ gap: spacing.xl }}>
        <DocumentSection options={options} isCreditNote={isCreditNote} />
        <LinesSection options={options} />
        <TextAreaField
          name="notes"
          label="Notes (shown on the document)"
          rows={4}
        />

        <View style={{ gap: spacing.sm }}>
          <FormError message={formError} />
          <Button
            title={editing ? "Save changes" : "Save draft"}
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
