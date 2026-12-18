/**
 * hooks/resources/prod/owner/Participants.r.ts
 * Customers and suppliers ("business participants"): the list, one record,
 * create / edit, and archive / restore (archiving only hides a record from
 * the normal list; "Show archived" brings it back into view).
 *
 *   useParticipants(filters)   infinite list (search, type, archived)
 *   useParticipant(id)         one record, for the edit form
 *   useCreateParticipant()     mutate({ body })
 *   useUpdateParticipant()     mutate({ params: { path: { participant } }, body })
 *   useArchiveParticipant()    mutate({ params: { path: { participant } } })
 *   useRestoreParticipant()    same
 *
 * Every write refreshes the list and the record. The invoice form's
 * customer list (GET /invoices/form-options) also depends on participants,
 * so writes refresh it too.
 */
import { $api } from "@/api/query";
import type { JsonBody, ResData, ResItem } from "@/api/types";
import { nextLaravelPage } from "@/api/pagination";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export type ParticipantListItem = ResItem<"/participants">;
export type Participant = ResData<"/participants/{participant}">;
export type ParticipantBody = JsonBody<"/participants", "post">;

export type ParticipantFilters = {
  q?: string;
  /** customer | supplier (spec). Empty means both. */
  type?: string;
  archived?: boolean;
};

const PER_PAGE = 20;

const listKey = () => $api.queryOptions("get", "/participants").queryKey;

export function useParticipants(filters: ParticipantFilters = {}) {
  const { archived, ...rest } = filters;
  const query = Object.fromEntries(
    Object.entries({
      ...rest,
      archived: archived ? 1 : undefined,
      per_page: PER_PAGE,
    }).filter(([, v]) => v !== undefined && v !== ""),
  );
  return $api.useInfiniteQuery(
    "get",
    "/participants",
    { params: { query } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => ({
        items: data.pages.flatMap((page) => page.data),
        total: data.pages[0]?.meta.total ?? 0,
        canManage: data.pages[0]?.meta.can_manage ?? false,
      }),
      meta: { reportErrors: true },
    },
  );
}

export const participantOptions = (id: string) =>
  $api.queryOptions(
    "get",
    "/participants/{participant}",
    { params: { path: { participant: id } } },
    { select: (res) => res.data, meta: { reportErrors: true } },
  );

export const useParticipant = (id: string | undefined) =>
  useQuery({ ...participantOptions(id ?? ""), enabled: !!id });

function useRefreshAfterWrite() {
  const queryClient = useQueryClient();
  return (id?: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: listKey() }),
      queryClient.invalidateQueries({
        queryKey: $api.queryOptions("get", "/invoices/form-options").queryKey,
      }),
      id
        ? queryClient.invalidateQueries({
            queryKey: participantOptions(id).queryKey,
          })
        : undefined,
    ]);
}

export function useCreateParticipant() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/participants", {
    onSuccess: () => refresh(),
    meta: { skipGlobalError: true },
  });
}

export function useUpdateParticipant() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("put", "/participants/{participant}", {
    onSuccess: (_res, vars) => refresh(vars.params.path.participant),
    meta: { skipGlobalError: true },
  });
}

export function useArchiveParticipant() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/participants/{participant}/archive", {
    onSuccess: (_res, vars) => refresh(vars.params.path.participant),
  });
}

export function useRestoreParticipant() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/participants/{participant}/restore", {
    onSuccess: (_res, vars) => refresh(vars.params.path.participant),
  });
}
