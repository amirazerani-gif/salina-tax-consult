/**
 * hooks/resources/prod/owner/Received.r.ts
 * Documents your suppliers sent you, received through your e-invoicing
 * provider. Read-only apart from marking a document as reviewed.
 *
 *   useReceivedDocuments(filters)  infinite list (search, status)
 *   useReceivedDocument(id)        one document with its lines
 *   useReviewReceived()            mutate({ params: { path: { receivedDocument } } })
 *   useUnreviewReceived()          same, undoes the review
 *
 * Reviewing changes `reviewed` and the list's `new_count`, so both writes
 * refresh the list and the document.
 */
import { $api } from "@/api/query";
import type { ResData, ResItem } from "@/api/types";
import { nextLaravelPage } from "@/api/pagination";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export type ReceivedListItem = ResItem<"/received">;
export type ReceivedDetail = ResData<"/received/{receivedDocument}">;

export type ReceivedFilters = {
  q?: string;
  /** new | reviewed (spec). Empty means all. */
  status?: string;
};

const PER_PAGE = 20;

const listKey = () => $api.queryOptions("get", "/received").queryKey;

export function useReceivedDocuments(filters: ReceivedFilters = {}) {
  const query = Object.fromEntries(
    Object.entries({ ...filters, per_page: PER_PAGE }).filter(
      ([, v]) => v !== undefined && v !== "",
    ),
  );
  return $api.useInfiniteQuery(
    "get",
    "/received",
    { params: { query } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => ({
        items: data.pages.flatMap((page) => page.data),
        total: data.pages[0]?.meta.total ?? 0,
        newCount: data.pages[0]?.meta.new_count ?? 0,
        receivingReady: data.pages[0]?.meta.receiving_ready ?? false,
      }),
      meta: { reportErrors: true },
    },
  );
}

export const receivedOptions = (id: string) =>
  $api.queryOptions(
    "get",
    "/received/{receivedDocument}",
    { params: { path: { receivedDocument: id } } },
    { select: (res) => res.data, meta: { reportErrors: true } },
  );

export const useReceivedDocument = (id: string | undefined) =>
  useQuery({ ...receivedOptions(id ?? ""), enabled: !!id });

function useRefreshAfterWrite() {
  const queryClient = useQueryClient();
  return (id: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: listKey() }),
      queryClient.invalidateQueries({ queryKey: receivedOptions(id).queryKey }),
    ]);
}

export function useReviewReceived() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/received/{receivedDocument}/review", {
    onSuccess: (_res, vars) => refresh(vars.params.path.receivedDocument),
  });
}

export function useUnreviewReceived() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("delete", "/received/{receivedDocument}/review", {
    onSuccess: (_res, vars) => refresh(vars.params.path.receivedDocument),
  });
}
