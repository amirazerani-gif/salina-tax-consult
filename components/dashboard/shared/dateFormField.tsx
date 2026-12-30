/**
 * components/dashboard/shared/dateFormField.tsx
 * The kit's DateField bound to react-hook-form for any form's values. The
 * value is the API's "YYYY-MM-DD" string ("" when empty).
 *
 *   const D = createDateField<MyValues>();
 *   <D name="period_start" label="Period from" />
 */
import { DateField } from "@/components/ui/dateField";
import React from "react";
import { useController, type FieldPath, type FieldValues } from "react-hook-form";

export function createDateField<T extends FieldValues>() {
  return function DateFormField({
    name,
    label,
    hint,
  }: {
    name: FieldPath<T>;
    label?: string;
    hint?: string;
  }) {
    const { field, fieldState } = useController<T>({ name });
    return (
      <DateField
        label={label}
        hint={hint}
        value={String(field.value ?? "") || null}
        onChange={(v) => field.onChange(v ?? "")}
        error={fieldState.error?.message}
      />
    );
  };
}
