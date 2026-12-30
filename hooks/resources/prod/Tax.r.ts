/**
 * hooks/resources/prod/Tax.r.ts
 * Corporate Tax: the returns list (with registration and `can_manage` in its
 * meta), the form definition, one return, and every write on it.
 */
import { client } from "@/api/client";
import { nextLaravelPage } from "@/api/pagination";
import { $api } from "@/api/query";
import type { ResData, ResItem } from "@/api/types";
import { XLSX, saveAndShare } from "@/lib/saveFile";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type TaxReturn = ResData<"/tax/computations/{computation}">;
export type TaxListItem = ResItem<"/tax/computations">;
export type TaxForm = ResData<"/tax/form">;
export type TaxField = TaxForm["sections"][number]["groups"][number]["fields"][number];

const listKey = () => $api.queryOptions("get", "/tax/computations").queryKey;
const returnOptions = (id: string) =>
  $api.queryOptions(
    "get",
    "/tax/computations/{computation}",
    { params: { path: { computation: id } } },
    { select: (res) => res.data, meta: { reportErrors: true } },
  );

export function useTaxReturns() {
  return $api.useInfiniteQuery(
    "get",
    "/tax/computations",
    { params: { query: { per_page: 20 } } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => ({
        items: data.pages.flatMap((p) => p.data),
        meta: data.pages[0]?.meta,
      }),
      meta: { reportErrors: true },
    },
  );
}

export const useTaxForm = () =>
  $api.useQuery("get", "/tax/form", undefined, {
    select: (res) => res.data,
    staleTime: 60 * 60 * 1000,
    meta: { reportErrors: true },
  });

export const useTaxReturn = (id: string | undefined) =>
  useQuery({ ...returnOptions(id ?? ""), enabled: !!id });

/** Refreshes the list and, when given, one return. */
function useRefresh() {
  const client = useQueryClient();
  return (id?: string) =>
    Promise.all([
      client.invalidateQueries({ queryKey: listKey() }),
      id ? client.invalidateQueries({ queryKey: returnOptions(id).queryKey }) : undefined,
    ]);
}

export function useSaveTaxRegistration() {
  const refresh = useRefresh();
  return $api.useMutation("put", "/tax/registration", {
    onSuccess: () => refresh(),
    meta: { skipGlobalError: true },
  });
}

export function useCreateTaxReturn() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/tax/computations", {
    onSuccess: () => refresh(),
    meta: { skipGlobalError: true },
  });
}

export function useDeleteTaxReturn() {
  const queryClient = useQueryClient();
  const refresh = useRefresh();
  return $api.useMutation("delete", "/tax/computations/{computation}", {
    onSuccess: (_r, v) => {
      queryClient.removeQueries({ queryKey: returnOptions(v.params.path.computation).queryKey });
      return refresh();
    },
  });
}

export function useSaveTaxData() {
  const refresh = useRefresh();
  return $api.useMutation("put", "/tax/computations/{computation}/return", {
    onSuccess: (_r, v) => refresh(v.params.path.computation),
    meta: { skipGlobalError: true },
  });
}

export function useSubmitTaxReturn() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/tax/computations/{computation}/finalize", {
    onSuccess: (_r, v) => refresh(v.params.path.computation),
    meta: { skipGlobalError: true },
  });
}

export function useReopenTaxReturn() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/tax/computations/{computation}/reopen", {
    onSuccess: (_r, v) => refresh(v.params.path.computation),
  });
}

export function useAcceptTaxReview() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/tax/computations/{computation}/review/accept", {
    onSuccess: (_r, v) => refresh(v.params.path.computation),
  });
}

export function useRequestTaxChanges() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/tax/computations/{computation}/review/changes", {
    onSuccess: (_r, v) => refresh(v.params.path.computation),
  });
}

export function useSaveFilingLogin() {
  const refresh = useRefresh();
  return $api.useMutation("put", "/tax/computations/{computation}/filing-login", {
    onSuccess: (_r, v) => refresh(v.params.path.computation),
    meta: { skipGlobalError: true },
  });
}

export function useDeleteFilingLogin() {
  const refresh = useRefresh();
  return $api.useMutation("delete", "/tax/computations/{computation}/filing-login", {
    onSuccess: (_r, v) => refresh(v.params.path.computation),
  });
}

export function useDownloadTaxReport() {
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { data } = await client.GET("/tax/computations/{computation}/report", {
        params: { path: { computation: id } },
        parseAs: "arrayBuffer",
      });
      await saveAndShare(data as unknown as ArrayBuffer, `${name} corporate tax.xlsx`, XLSX);
    },
  });
}
