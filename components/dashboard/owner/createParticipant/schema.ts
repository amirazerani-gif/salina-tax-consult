/**
 * components/dashboard/owner/createParticipant/schema.ts
 * The customer / supplier form's validation (zod), default values and the
 * mapping to the API's request body. Fields are strings; an empty one is
 * sent as null. Like the invoice form, validation is light: a name, at
 * least one of customer / supplier, and a well-formed email. The TRN and
 * everything else is checked by the backend, whose 422 field errors the
 * form puts back on the fields.
 *
 *   participantSchema               zod schema of ParticipantFormValues
 *   participantDefaults()           values for a new record
 *   participantDefaultsFrom(p)      values for editing a record
 *   toParticipantBody(values)       the POST / PUT body
 */
import type {
  Participant,
  ParticipantBody,
} from "@/hooks/resources/prod/owner/Participants.r";
import { z } from "zod";

export const participantSchema = z
  .object({
    is_customer: z.boolean(),
    is_supplier: z.boolean(),
    name: z.string().trim().min(1, "Enter a display name"),
    legal_name: z.string().trim(),
    trn: z.string().trim(),
    trade_licence_number: z.string().trim(),
    peppol_participant_id: z.string().trim(),
    email: z
      .string()
      .trim()
      .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email"),
    phone: z.string().trim(),
    address_line: z.string().trim(),
    city: z.string().trim(),
    emirate: z.string(),
    country: z.string().trim(),
    notes: z.string().trim(),
  })
  .refine((v) => v.is_customer || v.is_supplier, {
    path: ["is_customer"],
    message: "Choose customer, supplier or both",
  });

export type ParticipantFormValues = z.infer<typeof participantSchema>;

export const participantDefaults = (): ParticipantFormValues => ({
  is_customer: true,
  is_supplier: false,
  name: "",
  legal_name: "",
  trn: "",
  trade_licence_number: "",
  peppol_participant_id: "",
  email: "",
  phone: "",
  address_line: "",
  city: "",
  emirate: "",
  country: "AE",
  notes: "",
});

export const participantDefaultsFrom = (p: Participant): ParticipantFormValues => ({
  is_customer: p.is_customer,
  is_supplier: p.is_supplier,
  name: p.name,
  legal_name: p.legal_name ?? "",
  trn: p.trn ?? "",
  trade_licence_number: p.trade_licence_number ?? "",
  peppol_participant_id: p.peppol_participant_id ?? "",
  email: p.email ?? "",
  phone: p.phone ?? "",
  address_line: p.address_line ?? "",
  city: p.city ?? "",
  emirate: p.emirate ?? "",
  country: p.country ?? "AE",
  notes: p.notes ?? "",
});

const orNull = (v: string) => (v.trim() === "" ? null : v.trim());

export function toParticipantBody(v: ParticipantFormValues): ParticipantBody {
  return {
    is_customer: v.is_customer,
    is_supplier: v.is_supplier,
    name: v.name.trim(),
    legal_name: orNull(v.legal_name),
    trn: orNull(v.trn),
    trade_licence_number: orNull(v.trade_licence_number),
    peppol_participant_id: orNull(v.peppol_participant_id),
    email: orNull(v.email),
    phone: orNull(v.phone),
    address_line: orNull(v.address_line),
    city: orNull(v.city),
    emirate: (orNull(v.emirate) as ParticipantBody["emirate"]) ?? null,
    country: orNull(v.country),
    notes: orNull(v.notes),
  };
}
