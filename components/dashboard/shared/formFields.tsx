/**
 * components/dashboard/shared/formFields.tsx
 * The kit's Input, TextArea, Select and Checkbox bound to react-hook-form,
 * for any form's values. Call the factory once per form with its values
 * type and use the returned components inside that form's <FormProvider>:
 *
 *   const F = createFormFields<ParticipantFormValues>();
 *   <F.Input name="name" label="Display name" />
 *   <F.Select name="emirate" label="Emirate" options={…} clearable />
 *   <F.Checkbox name="is_customer" label="Customer" />
 *
 * `name` is checked against the form's values. The error text comes from
 * the field's validation or from the server (see setServerErrors).
 */
import { inlineErrors } from "@/components/auth/formError";
import { Checkbox } from "@/components/ui/checkbox";
import { Input, type InputProps } from "@/components/ui/input";
import { Select, type SelectOption } from "@/components/ui/select";
import { TextArea, type TextAreaProps } from "@/components/ui/textArea";
import React from "react";
import {
  useController,
  type FieldPath,
  type FieldValues,
  type UseFormReturn,
} from "react-hook-form";

export function createFormFields<T extends FieldValues>() {
  type Name = FieldPath<T>;

  function InputField({
    name,
    ...props
  }: { name: Name } & Omit<InputProps, "value" | "onChangeText" | "error">) {
    const { field, fieldState } = useController<T>({ name });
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

  function TextAreaField({
    name,
    ...props
  }: { name: Name } & Omit<TextAreaProps, "value" | "onChangeText" | "error">) {
    const { field, fieldState } = useController<T>({ name });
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

  function SelectField({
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
    const { field, fieldState } = useController<T>({ name });
    return (
      <Select
        {...props}
        value={String(field.value ?? "") || null}
        onChange={(v) => field.onChange(v ?? "")}
        error={fieldState.error?.message}
      />
    );
  }

  function CheckboxField({
    name,
    label,
  }: {
    name: Name;
    label: string;
  }) {
    const { field, fieldState } = useController<T>({ name });
    return (
      <Checkbox
        label={label}
        checked={!!field.value}
        onChange={field.onChange}
        error={fieldState.error?.message}
      />
    );
  }

  return {
    Input: InputField,
    TextArea: TextAreaField,
    Select: SelectField,
    Checkbox: CheckboxField,
  };
}

/**
 * Puts a rejected request's field messages on the form and returns the
 * message to show above the buttons: the server's general message, or a hint
 * when fields were highlighted. Null when the error is not a 4xx.
 */
export function setServerErrors<T extends FieldValues>(
  form: UseFormReturn<T>,
  error: unknown,
): string | null {
  const { fields, general } = inlineErrors(error);
  const keys = Object.keys(fields);
  keys.forEach((key) =>
    form.setError(key as FieldPath<T>, { type: "server", message: fields[key] }),
  );
  return general ?? (keys.length ? "Please fix the highlighted fields." : null);
}
