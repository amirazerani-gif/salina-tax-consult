/**
 * components/dashboard/shared/serviceRequestForm/schema.ts
 * Validation, defaults and the request body for the two request forms: the
 * professional VAT service (package, period, filing details) and a service
 * priced by offers (what the business does and how much it invoices).
 * The body is cast because the form holds plain strings where the spec has
 * enums, and a quote request leaves out the VAT period fields.
 */
import type { ServiceRequestBody } from "@/hooks/resources/prod/Services.r";
import { z } from "zod";

const base = {
  legal_entity_id: z.string().min(1, "Choose the company"),
  business_activity: z.string().trim().min(2, "Tell us what the business does"),
  requirements: z.string().trim(),
  invoice_count: z.string().trim().regex(/^\d*$/, "Use a whole number"),
};

export const professionalSchema = z.object({
  ...base,
  package_id: z.string().min(1, "Choose a package"),
  period_start: z.string().min(1, "Choose the first day"),
  period_end: z.string().min(1, "Choose the last day"),
  filing_frequency: z.string().min(1, "Choose how often you file"),
  emirate: z.string().min(1, "Choose the emirate"),
  trn: z.string().trim(),
  accounting_system: z.string().trim(),
});
export const quoteSchema = z.object({
  ...base,
  accounting_system: z.string().trim(),
});

export type RequestValues = z.infer<typeof professionalSchema> & {
  accounting_system: string;
};

export const requestDefaults = (): RequestValues => ({
  legal_entity_id: "",
  business_activity: "",
  requirements: "",
  invoice_count: "",
  package_id: "",
  period_start: "",
  period_end: "",
  filing_frequency: "",
  emirate: "",
  trn: "",
  accounting_system: "",
});

export function toRequestBody(v: RequestValues, quote: boolean): ServiceRequestBody {
  const common = {
    legal_entity_id: v.legal_entity_id,
    business_activity: v.business_activity,
    requirements: v.requirements || undefined,
    invoice_count: v.invoice_count ? Number(v.invoice_count) : undefined,
    accounting_system: v.accounting_system || undefined,
  };
  if (quote) return common as ServiceRequestBody;
  return {
    ...common,
    package_id: v.package_id,
    period_start: v.period_start,
    period_end: v.period_end,
    filing_frequency: v.filing_frequency,
    emirate: v.emirate,
    trn: v.trn || undefined,
  } as ServiceRequestBody;
}
