/**
 * components/dashboard/shared/services/serviceKind.ts
 * Tells the three kinds of service apart: software (an access period, ordered
 * straight away), professional (packages, a request form and a price per
 * request) and quote (priced by offers, such as e-invoicing setup).
 */
import type { Service, ServiceDetail } from "@/hooks/resources/prod/Services.r";

export type ServiceKind = "software" | "professional" | "quote";

export function serviceKind(s: Pick<Service | ServiceDetail, "type" | "pricing_method" | "packages">): ServiceKind {
  if (s.pricing_method === "quote") return "quote";
  if (s.type === "software") return "software";
  return "professional";
}
