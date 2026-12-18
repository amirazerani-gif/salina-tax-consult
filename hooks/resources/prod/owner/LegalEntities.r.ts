/**
 * hooks/resources/prod/owner/LegalEntities.r.ts
 * The registered businesses of this organization that issue and receive
 * invoices, and their ASP (accredited service provider) appointment.
 *
 *   useLegalEntities()           the list, with `meta.can_manage` and `meta.partner`
 *   useLegalEntity(id)           one entity, for the edit form
 *   useCreateLegalEntity()       mutate({ body })
 *   useUpdateLegalEntity()       mutate({ params: { path: { legalEntity } }, body })
 *   useAppointAsp()              mutate({ params: { path: { legalEntity } }, body })
 *   useRemoveAspAppointment()    mutate({ params: { path: { legalEntity } } })
 *
 * Writes refresh the list, the entity, the invoice form's seller list and
 * the dashboard (its setup checklist counts legal entities and the ASP).
 */
import { $api } from "@/api/query";
import type { JsonBody, ResData, ResItem } from "@/api/types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { dashboardOptions } from "./Dashboard.r";

export type LegalEntityListItem = ResItem<"/legal-entities">;
export type LegalEntity = ResData<"/legal-entities/{legalEntity}">;
export type LegalEntityBody = JsonBody<"/legal-entities", "post">;

const listKey = () => $api.queryOptions("get", "/legal-entities").queryKey;

/** The list answers `{ data, meta }`; the screen needs both. */
export const useLegalEntities = () =>
  $api.useQuery("get", "/legal-entities", undefined, {
    select: (res) => ({
      items: res.data,
      canManage: res.meta.can_manage,
      /** Name of the e-invoicing partner, once the backend knows it. */
      partner: res.meta.partner,
    }),
    meta: { reportErrors: true },
  });

export const legalEntityOptions = (id: string) =>
  $api.queryOptions(
    "get",
    "/legal-entities/{legalEntity}",
    { params: { path: { legalEntity: id } } },
    { select: (res) => res.data, meta: { reportErrors: true } },
  );

export const useLegalEntity = (id: string | undefined) =>
  useQuery({ ...legalEntityOptions(id ?? ""), enabled: !!id });

function useRefreshAfterWrite() {
  const queryClient = useQueryClient();
  return (id?: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: listKey() }),
      queryClient.invalidateQueries({
        queryKey: $api.queryOptions("get", "/invoices/form-options").queryKey,
      }),
      queryClient.invalidateQueries({ queryKey: dashboardOptions().queryKey }),
      id
        ? queryClient.invalidateQueries({
            queryKey: legalEntityOptions(id).queryKey,
          })
        : undefined,
    ]);
}

export function useCreateLegalEntity() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/legal-entities", {
    onSuccess: () => refresh(),
    meta: { skipGlobalError: true },
  });
}

export function useUpdateLegalEntity() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("put", "/legal-entities/{legalEntity}", {
    onSuccess: (_res, vars) => refresh(vars.params.path.legalEntity),
    meta: { skipGlobalError: true },
  });
}

export function useAppointAsp() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation(
    "post",
    "/legal-entities/{legalEntity}/asp-appointment",
    { onSuccess: (_res, vars) => refresh(vars.params.path.legalEntity) },
  );
}

export function useRemoveAspAppointment() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation(
    "delete",
    "/legal-entities/{legalEntity}/asp-appointment",
    { onSuccess: (_res, vars) => refresh(vars.params.path.legalEntity) },
  );
}
