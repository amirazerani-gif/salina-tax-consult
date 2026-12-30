/** Form values of a return, shaped like the request: `key` or `key.current` / `key.previous`. */
import type { TaxForm, TaxReturn } from "@/hooks/resources/prod/Tax.r";

export type TaxValues = Record<string, string | Record<string, string>>;

export function toTaxValues(form: TaxForm, data: TaxReturn["return_data"]): TaxValues {
  const saved = data as Record<string, unknown>;
  const out: TaxValues = {};
  for (const section of form.sections)
    for (const group of section.groups)
      for (const { key } of group.fields) {
        const value = saved[key];
        if (section.periods) {
          const byPeriod = (value ?? {}) as Record<string, string | null>;
          out[key] = Object.fromEntries(form.periods.map((p) => [p, byPeriod[p] ?? ""]));
        } else out[key] = (value as string | null) ?? "";
      }
  return out;
}
