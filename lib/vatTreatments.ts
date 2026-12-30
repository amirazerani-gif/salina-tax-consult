/**
 * lib/vatTreatments.ts
 * Picks the VAT treatments (from GET /vat/options) that apply to one side of
 * a calculation. `applies_to` is a plain string in the spec, so it is read by
 * keyword: "sales" / "purchases", or both. If nothing matches, every
 * treatment is offered rather than an empty list.
 */
import type { VatOptions } from "@/hooks/resources/prod/Vat.r";
import type { SelectOption } from "@/components/ui/select";

export type VatSide = "sales" | "purchases";

export function treatmentOptions(
  options: VatOptions | undefined,
  side: VatSide,
): SelectOption[] {
  const all = options?.treatments ?? [];
  const word = side === "sales" ? /sale|output|customer/i : /purchase|input|expense|supplier/i;
  const matching = all.filter((t) => /both|all/i.test(t.applies_to) || word.test(t.applies_to));
  return (matching.length ? matching : all).map((t) => ({
    value: t.code,
    label: t.name,
  }));
}

export const treatmentName = (options: VatOptions | undefined, code: string) =>
  options?.treatments.find((t) => t.code === code)?.name ?? code;
