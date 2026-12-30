/**
 * components/dashboard/shared/vatClassifications/schema.ts
 * Validation (zod), defaults and request body for "Add a classification".
 * A classification fixes the VAT treatment of a customer (sales) or a
 * supplier (purchases) for the lines of later uploads that name none.
 * The reason is required (the legal basis or advice); the recoverable
 * percentage is for suppliers only.
 */
import type { VatClassificationBody } from "@/hooks/resources/prod/Vat.r";
import { z } from "zod";

export const classificationSchema = z.object({
  party_type: z.enum(["customer", "supplier"]),
  name: z.string().trim().min(1, "Enter the name"),
  trn: z.string().trim(),
  treatment_code: z.string().min(1, "Choose the VAT treatment"),
  recoverable_percent: z.string().trim(),
  reason: z.string().trim().min(1, "Give the reason"),
});

export type ClassificationValues = z.infer<typeof classificationSchema>;

export const classificationDefaults = (): ClassificationValues => ({
  party_type: "customer",
  name: "",
  trn: "",
  treatment_code: "",
  recoverable_percent: "",
  reason: "",
});

export const toClassificationBody = (v: ClassificationValues): VatClassificationBody => ({
  party_type: v.party_type,
  name: v.name,
  trn: v.trn || undefined,
  treatment_code: v.treatment_code,
  recoverable_percent:
    v.party_type === "supplier" && v.recoverable_percent !== ""
      ? Number(v.recoverable_percent)
      : undefined,
  reason: v.reason,
});
