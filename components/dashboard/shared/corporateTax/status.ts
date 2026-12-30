import type { TaxListItem } from "@/hooks/resources/prod/Tax.r";

export function taxStatus(isDraft: boolean, review: TaxListItem["review_status"]) {
  if (review === "filed") return { label: "Filed", tone: "success" } as const;
  if (review === "accepted") return { label: "Accepted", tone: "success" } as const;
  if (review === "sent") return { label: "Calculation to review", tone: "warning" } as const;
  if (review === "changes_requested")
    return { label: "Changes requested", tone: "warning" } as const;
  return isDraft
    ? ({ label: "Draft", tone: "warning" } as const)
    : ({ label: "Submitted", tone: "primary" } as const);
}
