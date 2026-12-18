/**
 * hooks/resources/prod/owner/Billing.r.ts
 * Plan & usage (view only): the plan, its limits, the documents counted in
 * a month and the plan history.
 *
 *   useBilling(period)           plan, usage, counts and history for "YYYY-MM"
 *   useBillingEntries(period)    infinite list of the documents counted that month
 *
 * `period` is "YYYY-MM"; leave it out for the current month.
 */
import { $api } from "@/api/query";
import type { ResData, ResItem } from "@/api/types";
import { nextLaravelPage } from "@/api/pagination";

export type Billing = ResData<"/billing">;
export type BillingEntry = ResItem<"/billing/entries">;

export const useBilling = (period?: string) =>
  $api.useQuery(
    "get",
    "/billing",
    { params: { query: period ? { period } : {} } },
    { select: (res) => res.data, meta: { reportErrors: true } },
  );

export function useBillingEntries(period?: string) {
  return $api.useInfiniteQuery(
    "get",
    "/billing/entries",
    { params: { query: { ...(period ? { period } : {}), per_page: 20 } } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => ({
        items: data.pages.flatMap((page) => page.data),
        total: data.pages[0]?.meta.total ?? 0,
      }),
      meta: { reportErrors: true },
    },
  );
}
