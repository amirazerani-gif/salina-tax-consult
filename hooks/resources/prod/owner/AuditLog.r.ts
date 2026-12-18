/**
 * hooks/resources/prod/owner/AuditLog.r.ts
 * Every change made in the organization: who, what and when. Read only;
 * entries cannot be edited or deleted.
 *
 *   useAuditLog()   infinite list, newest first
 */
import { $api } from "@/api/query";
import type { ResItem } from "@/api/types";
import { nextLaravelPage } from "@/api/pagination";

export type AuditEntry = ResItem<"/audit-log">;

export const useAuditLog = () =>
  $api.useInfiniteQuery(
    "get",
    "/audit-log",
    { params: { query: { per_page: 25 } } },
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
