/**
 * components/dashboard/shared/organizationSetup/schema.ts
 * Validation (zod) and request body for the "Set up your organization" form.
 * The organization name and the registered legal name are required; the TRN
 * and the emirate are optional, and the TRN, when given, is 15 digits (the
 * backend checks it again and its 422 messages are put on the fields).
 */
import type { JsonBody } from "@/api/types";
import { z } from "zod";

export const organizationSchema = z.object({
  name: z.string().trim().min(1, "Enter the organization name"),
  legal_name: z.string().trim().min(1, "Enter the registered legal name"),
  trn: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{15}$/.test(v), "The TRN is 15 digits"),
  emirate: z.string(),
});

export type OrganizationFormValues = z.infer<typeof organizationSchema>;

export const organizationDefaults: OrganizationFormValues = {
  name: "",
  legal_name: "",
  trn: "",
  emirate: "",
};

/** Optional fields that were left empty are not sent. */
type Emirate = NonNullable<JsonBody<"/organizations", "post">["emirate"]>;

export const toOrganizationBody = (v: OrganizationFormValues) => ({
  name: v.name.trim(),
  legal_name: v.legal_name.trim(),
  ...(v.trn.trim() ? { trn: v.trn.trim() } : {}),
  ...(v.emirate ? { emirate: v.emirate as Emirate } : {}),
});
