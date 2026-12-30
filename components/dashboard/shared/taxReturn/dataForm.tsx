/**
 * The return data with Save draft and Submit. Editable only for a draft the
 * user can manage (`can_manage`). Submit saves first, then sends the
 * declaration; 422s land on their fields and open the sections holding them.
 */
import { FormError } from "@/components/auth/formError";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/components/ui/toast";
import { isApiError } from "@/api/errors";
import {
  useSaveTaxData,
  useSubmitTaxReturn,
  type TaxForm,
  type TaxReturn,
} from "@/hooks/resources/prod/Tax.r";
import { useTheme } from "@/theme";
import React, { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { View } from "react-native";
import { FieldSection } from "./fieldSection";
import { toTaxValues, type TaxValues } from "./values";

export function DataForm({ form: def, item }: { form: TaxForm; item: TaxReturn }) {
  const { spacing } = useTheme();
  const values = useMemo(() => toTaxValues(def, item.return_data), [def, item.return_data]);
  // A refetch updates untouched fields and keeps what is being typed.
  const form = useForm<TaxValues>({ values, resetOptions: { keepDirtyValues: true } });
  const save = useSaveTaxData();
  const submit = useSubmitTaxReturn();
  const [open, setOpen] = useState<string[]>([]);
  const [declared, setDeclared] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const editable = item.is_draft && item.can_manage;
  const path = { params: { path: { computation: item.id } } };

  const fail = (e: unknown) => {
    if (!isApiError(e)) return setError("Something went wrong. Try again.");
    const fields = Object.entries(e.fieldErrors).map(
      ([k, message]) => [k.replace(/^data\./, ""), message] as const,
    );
    fields.forEach(([k, message]) => form.setError(k, { type: "server", message }));
    const bad = new Set(fields.map(([k]) => k.split(".")[0]));
    const sections = def.sections
      .filter((s) => s.groups.some((g) => g.fields.some((f) => bad.has(f.key))))
      .map((s) => s.key);
    setOpen((prev) => [...new Set([...prev, ...sections])]);
    setError(e.fieldErrors.return ?? e.message);
  };

  const run = async (andSubmit: boolean) => {
    setError(null);
    form.clearErrors();
    try {
      const data = form.getValues();
      // The spec types `data` as an array; it is an object keyed by field.
      const saved = await save.mutateAsync({ ...path, body: { data: data as never } });
      form.reset(data);
      if (!andSubmit) return toast.success(saved.message ?? "Draft saved");
      const res = await submit.mutateAsync({ ...path, body: { declaration: true } });
      toast.success(res.message ?? "Submitted");
    } catch (e) {
      fail(e);
    }
  };

  return (
    <FormProvider {...form}>
      <View style={{ gap: spacing.md }}>
        {def.sections.map((s) => (
          <FieldSection
            key={s.key}
            section={s}
            periods={def.periods}
            editable={editable}
            open={open.includes(s.key)}
            onToggle={() =>
              setOpen((prev) =>
                prev.includes(s.key) ? prev.filter((k) => k !== s.key) : [...prev, s.key],
              )
            }
          />
        ))}
        {editable ? (
          <>
            <Checkbox label={def.declaration} checked={declared} onChange={setDeclared} />
            <FormError message={error} />
            <Button
              title="Save draft"
              variant="outline"
              loading={save.isPending}
              disabled={submit.isPending}
              onPress={() => void run(false)}
            />
            <Button
              title="Submit return data"
              disabled={!declared || save.isPending}
              loading={submit.isPending}
              onPress={() => void run(true)}
            />
          </>
        ) : null}
      </View>
    </FormProvider>
  );
}
