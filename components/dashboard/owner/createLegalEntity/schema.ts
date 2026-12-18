/**
 * components/dashboard/owner/createLegalEntity/schema.ts
 * The legal entity form's validation (zod), default values and request body.
 * Only the registered legal name is required here; the TRN, emirate and the
 * rest are checked by the backend, whose 422 field errors the form puts back
 * on the fields. An empty field is sent as null.
 *
 *   legalEntitySchema             zod schema of LegalEntityFormValues
 *   legalEntityDefaults()         values for a new entity
 *   legalEntityDefaultsFrom(e)    values for editing an entity
 *   toLegalEntityBody(values)     the POST / PUT body
 */
import type {
  LegalEntity,
  LegalEntityBody,
} from "@/hooks/resources/prod/owner/LegalEntities.r";
import { z } from "zod";

export const legalEntitySchema = z.object({
  legal_name: z.string().trim().min(1, "Enter the registered legal name"),
  trade_name: z.string().trim(),
  trade_licence_number: z.string().trim(),
  trn: z.string().trim(),
  emirate: z.string(),
  address_line: z.string().trim(),
  city: z.string().trim(),
  make_default: z.boolean(),
});

export type LegalEntityFormValues = z.infer<typeof legalEntitySchema>;

export const legalEntityDefaults = (): LegalEntityFormValues => ({
  legal_name: "",
  trade_name: "",
  trade_licence_number: "",
  trn: "",
  emirate: "",
  address_line: "",
  city: "",
  make_default: false,
});

export const legalEntityDefaultsFrom = (e: LegalEntity): LegalEntityFormValues => ({
  legal_name: e.legal_name,
  trade_name: e.trade_name ?? "",
  trade_licence_number: e.trade_licence_number ?? "",
  trn: e.trn ?? "",
  emirate: e.emirate ?? "",
  address_line: e.address_line ?? "",
  city: e.city ?? "",
  make_default: e.is_default,
});

const orNull = (v: string) => (v.trim() === "" ? null : v.trim());

export function toLegalEntityBody(v: LegalEntityFormValues): LegalEntityBody {
  return {
    legal_name: v.legal_name.trim(),
    trade_name: orNull(v.trade_name),
    trade_licence_number: orNull(v.trade_licence_number),
    trn: orNull(v.trn),
    emirate: (orNull(v.emirate) as LegalEntityBody["emirate"]) ?? null,
    address_line: orNull(v.address_line),
    city: orNull(v.city),
    make_default: v.make_default,
  };
}
