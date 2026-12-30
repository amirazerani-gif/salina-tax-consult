/**
 * components/dashboard/shared/services/requestTone.ts
 * The colour of a request's status badge, as on the web: amber while the
 * customer is expected to do something, blue while the team works.
 */
import type { BadgeTone } from "@/components/ui/badge";
import type { ServiceRequestRow } from "@/hooks/resources/prod/Services.r";

export function requestTone(r: Pick<ServiceRequestRow, "status" | "needs_action">): BadgeTone {
  if (r.status === "cancelled") return "neutral";
  if (r.status === "completed") return "success";
  return r.needs_action || r.status === "awaiting_offers" ? "warning" : "info";
}
