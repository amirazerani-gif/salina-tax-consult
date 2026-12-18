/**
 * lib/invoiceStatus.ts
 * Picks the badge tone for an invoice status or e-invoicing (transmission)
 * status. The spec types both as plain strings, so the tone is derived from
 * the value and label by keyword rather than from a closed list:
 *
 *   error     rejected, failed, undelivered, problem
 *   success   finalised, delivered, submitted, accepted
 *   warning   draft, not sent, pending
 *   neutral   anything else (queued, sending…)
 *
 * If the backend adds a status whose name misses these keywords, add it here.
 */
import type { BadgeTone } from "@/components/ui/badge";

export function statusTone(
  value?: string | null,
  label?: string | null,
): BadgeTone {
  const s = `${value ?? ""} ${label ?? ""}`.toLowerCase();
  if (/reject|fail|undeliver|problem|error|invalid/.test(s)) return "error";
  if (/deliver|finali|accept|submitted|complete|checked|reviewed/.test(s))
    return "success";
  if (/draft|not[_ ]sent|pending/.test(s)) return "warning";
  return "neutral";
}
