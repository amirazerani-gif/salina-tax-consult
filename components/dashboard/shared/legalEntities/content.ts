/**
 * components/dashboard/shared/legalEntities/content.ts
 * Copy for the legal entities screen: the ASP notice and how an entity's
 * ASP appointment status is shown.
 */
import type { BadgeTone } from "@/components/ui/badge";

export const ASP_NOTICE = {
  title: "Your e-invoicing provider (ASP)",
  body: "Under UAE rules each business appoints an Accredited Service Provider (ASP) to exchange its e-invoices and report them to the FTA. Salina E-Invoice is your invoicing software; your invoices travel through our accredited partner, which you appoint as your ASP. Once we have checked the appointment with the partner, the legal entity can send live and receive invoices from suppliers.",
  noPartner:
    "We will tell you the partner's name and how to appoint it before live sending starts.",
  withPartner: (partner: string) =>
    `Your accredited partner is ${partner}. Appoint it as your ASP, then confirm the appointment on the legal entity.`,
};

/** The label and badge tone for an entity's `asp` block. */
export function aspStatus(asp: {
  status: string;
  appointed_on: string | null;
  verified_at: string | null;
}): { label: string; tone: BadgeTone } {
  if (asp.verified_at || asp.status === "verified")
    return { label: "Verified", tone: "success" };
  if (asp.appointed_on) return { label: "Awaiting check", tone: "warning" };
  return { label: "Not confirmed", tone: "neutral" };
}
