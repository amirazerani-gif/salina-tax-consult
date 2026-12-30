/**
 * components/dashboard/shared/createVatCalculation/schema.ts
 * Validation (zod), defaults and the request body for "Start a calculation
 * for a period". The period is required; the name and legal entity are
 * optional. Everything else (an end before the start) is checked by the
 * backend and shown on the field.
 */
import type { VatCalculationBody } from "@/hooks/resources/prod/Vat.r";
import { z } from "zod";

export const vatCalculationSchema = z.object({
  period_start: z.string().min(1, "Choose the first day"),
  period_end: z.string().min(1, "Choose the last day"),
  title: z.string().trim(),
  legal_entity_id: z.string(),
});

export type VatCalculationValues = z.infer<typeof vatCalculationSchema>;

export const vatCalculationDefaults = (): VatCalculationValues => ({
  period_start: "",
  period_end: "",
  title: "",
  legal_entity_id: "",
});

export const toVatCalculationBody = (v: VatCalculationValues): VatCalculationBody => ({
  period_start: v.period_start,
  period_end: v.period_end,
  title: v.title || undefined,
  legal_entity_id: v.legal_entity_id || undefined,
});
