/**
 * components/dashboard/owner/createInvoice/schema.ts
 * The invoice form's validation (zod), its default values and the mapping to
 * the API's request body. Form fields are strings (text inputs); numbers are
 * parsed only when the body is built.
 *
 * Validation is deliberately light, like the web app: "Drafts can be saved
 * incomplete. All tax checks run when you finalise." So it requires what a
 * draft cannot exist without (seller, issue date, currency, at least one
 * line) and checks that what is typed is well formed (dates, numbers, a due
 * date not before the issue date). Everything else is left to the backend,
 * whose 422 field errors are put back on the matching fields by the form.
 * To make the app stricter, add rules here.
 *
 *   invoiceSchema               zod schema of InvoiceFormValues
 *   emptyLine()                 a blank line (quantity 1, unit C62, VAT S)
 *   defaultsForCreate(options)  values for a new document
 *   defaultsFromInvoice(i)      values for editing an existing draft
 *   toRequestBody(values)       the POST / PUT body
 *   estimateTotals(lines, vat)  net / VAT / total shown while typing
 */
import type {
  Invoice,
  InvoiceBody,
  InvoiceFormOptions,
} from "@/hooks/resources/prod/owner/Invoices.r";
import { toDateOnly } from "@/lib/format";
import { z } from "zod";

/** The company's own currency: no exchange rate is needed for it. */
export const BASE_CURRENCY = "AED";

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date");
const optionalDate = z
  .string()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use a valid date");
const optionalNumber = (message: string, min = 0) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || (!Number.isNaN(Number(v)) && Number(v) >= min), message);

export const lineSchema = z.object({
  description: z.string().trim(),
  quantity: z
    .string()
    .trim()
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) > 0, "Greater than 0"),
  unit_code: z.string().min(1, "Choose a unit"),
  unit_price: optionalNumber("Enter a valid price"),
  discount_amount: optionalNumber("Enter a valid discount"),
  vat_category: z.string().min(1, "Choose a VAT category"),
  vat_exemption_reason: z.string().trim(),
});

export const invoiceSchema = z
  .object({
    legal_entity_id: z.string().min(1, "Choose the seller"),
    customer_id: z.string(),
    currency: z.string().min(1, "Choose a currency"),
    exchange_rate: optionalNumber("Enter a valid rate"),
    issue_date: dateString,
    supply_date: optionalDate,
    due_date: optionalDate,
    purchase_order_reference: z.string().trim(),
    buyer_reference: z.string().trim(),
    credit_reason: z.string().trim(),
    notes: z.string(),
    lines: z.array(lineSchema).min(1, "Add at least one line"),
  })
  .superRefine((v, ctx) => {
    if (v.due_date && v.due_date < v.issue_date) {
      ctx.addIssue({
        code: "custom",
        path: ["due_date"],
        message: "Due date can't be before the issue date",
      });
    }
  });

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;
export type LineValues = InvoiceFormValues["lines"][number];

export const emptyLine = (): LineValues => ({
  description: "",
  quantity: "1",
  unit_code: "C62",
  unit_price: "",
  discount_amount: "",
  vat_category: "S",
  vat_exemption_reason: "",
});

export function defaultsForCreate(options: InvoiceFormOptions): InvoiceFormValues {
  const seller =
    options.legalEntities.find((e) => e.is_default) ?? options.legalEntities[0];
  return {
    legal_entity_id: seller?.id ?? "",
    customer_id: "",
    currency: options.currencies.includes(BASE_CURRENCY)
      ? BASE_CURRENCY
      : (options.currencies[0] ?? BASE_CURRENCY),
    exchange_rate: "",
    issue_date: toDateOnly(new Date()),
    supply_date: "",
    due_date: "",
    purchase_order_reference: "",
    buyer_reference: "",
    credit_reason: "",
    notes: "",
    lines: [emptyLine()],
  };
}

/** "10.0000" → "10", so the inputs show what a person would type. */
const trimNumber = (v: string | null | undefined) =>
  v === null || v === undefined || v === "" ? "" : String(Number(v));

export function defaultsFromInvoice(invoice: Invoice): InvoiceFormValues {
  return {
    legal_entity_id: invoice.legal_entity_id,
    customer_id: invoice.customer_id,
    currency: invoice.currency,
    exchange_rate: trimNumber(invoice.exchange_rate),
    issue_date: invoice.issue_date,
    supply_date: invoice.supply_date ?? "",
    due_date: invoice.due_date ?? "",
    purchase_order_reference: invoice.purchase_order_reference ?? "",
    buyer_reference: invoice.buyer_reference ?? "",
    credit_reason: invoice.credit_reason ?? "",
    notes: invoice.notes ?? "",
    lines: invoice.lines.length
      ? invoice.lines.map((l) => ({
          description: l.description,
          quantity: trimNumber(l.quantity),
          unit_code: l.unit_code,
          unit_price: trimNumber(l.unit_price),
          discount_amount: Number(l.discount_amount) ? trimNumber(l.discount_amount) : "",
          vat_category: l.vat_category,
          vat_exemption_reason: l.vat_exemption_reason ?? "",
        }))
      : [emptyLine()],
  };
}

const orNull = (v: string) => (v.trim() === "" ? null : v.trim());

export function toRequestBody(
  values: InvoiceFormValues,
  isCreditNote: boolean,
): InvoiceBody {
  const foreign = values.currency !== BASE_CURRENCY;
  return {
    legal_entity_id: values.legal_entity_id,
    customer_id: values.customer_id,
    issue_date: values.issue_date,
    supply_date: orNull(values.supply_date),
    due_date: orNull(values.due_date),
    currency: values.currency,
    exchange_rate: foreign && values.exchange_rate ? Number(values.exchange_rate) : null,
    buyer_reference: orNull(values.buyer_reference),
    purchase_order_reference: orNull(values.purchase_order_reference),
    notes: orNull(values.notes),
    credit_reason: isCreditNote ? orNull(values.credit_reason) : undefined,
    lines: values.lines.map((l) => ({
      description: l.description,
      quantity: Number(l.quantity) || 0,
      unit_code: l.unit_code as InvoiceBody["lines"][number]["unit_code"],
      unit_price: Number(l.unit_price) || 0,
      discount_amount: l.discount_amount ? Number(l.discount_amount) : null,
      vat_category: l.vat_category as InvoiceBody["lines"][number]["vat_category"],
      vat_exemption_reason: orNull(l.vat_exemption_reason),
    })),
  };
}

/**
 * A running estimate of the totals while the user types. The backend
 * recalculates on save, so this is only a guide. `rates` maps a VAT category
 * value to its rate from the form options; a rate sent as a fraction
 * (0.05) is read as a percentage (5).
 */
export function estimateTotals(
  lines: LineValues[],
  rates: Record<string, string>,
): { net: number; vat: number; total: number; lineNet: number[] } {
  let net = 0;
  let vat = 0;
  const lineNet = lines.map((l) => {
    const n =
      (Number(l.quantity) || 0) * (Number(l.unit_price) || 0) -
      (Number(l.discount_amount) || 0);
    const rate = Number(rates[l.vat_category] ?? 0);
    const pct = rate > 0 && rate < 1 ? rate * 100 : rate;
    net += n;
    vat += (n * pct) / 100;
    return n;
  });
  return { net, vat, total: net + vat, lineNet };
}
