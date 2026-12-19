/**
 * components/dashboard/shared/createInvoice/fields.tsx
 * The kit's Input, Select, DateField and TextArea bound to react-hook-form,
 * so a form reads `<InputField name="notes" label="Notes" />` instead of
 * repeating a Controller around every control. They must sit inside a
 * <FormProvider>; the error text comes from the field's validation or from
 * the server (see invoiceForm.tsx).
 *
 * `name` is a path into InvoiceFormValues, including array paths such as
 * "lines.0.description".
 */
import { DateField } from "@/components/ui/dateField";
import { Input, type InputProps } from "@/components/ui/input";
import { Select, type SelectOption } from "@/components/ui/select";
import { TextArea, type TextAreaProps } from "@/components/ui/textArea";
import React from "react";
import { useController, type FieldPath } from "react-hook-form";
import type { InvoiceFormValues } from "./schema";

type Name = FieldPath<InvoiceFormValues>;

export function InputField({
  name,
  ...props
}: { name: Name } & Omit<InputProps, "value" | "onChangeText" | "error">) {
  const { field, fieldState } = useController<InvoiceFormValues>({ name });
  return (
    <Input
      {...props}
      value={String(field.value ?? "")}
      onChangeText={field.onChange}
      onBlur={field.onBlur}
      error={fieldState.error?.message}
    />
  );
}

export function TextAreaField({
  name,
  ...props
}: { name: Name } & Omit<TextAreaProps, "value" | "onChangeText" | "error">) {
  const { field, fieldState } = useController<InvoiceFormValues>({ name });
  return (
    <TextArea
      {...props}
      value={String(field.value ?? "")}
      onChangeText={field.onChange}
      onBlur={field.onBlur}
      error={fieldState.error?.message}
    />
  );
}

export function SelectField({
  name,
  ...props
}: {
  name: Name;
  label?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
  clearable?: boolean;
}) {
  const { field, fieldState } = useController<InvoiceFormValues>({ name });
  return (
    <Select
      {...props}
      value={String(field.value ?? "") || null}
      onChange={(v) => field.onChange(v ?? "")}
      error={fieldState.error?.message}
    />
  );
}

export function DateInputField({
  name,
  ...props
}: { name: Name; label?: string; hint?: string; clearable?: boolean }) {
  const { field, fieldState } = useController<InvoiceFormValues>({ name });
  return (
    <DateField
      {...props}
      value={String(field.value ?? "") || null}
      onChange={(v) => field.onChange(v ?? "")}
      error={fieldState.error?.message}
    />
  );
}
