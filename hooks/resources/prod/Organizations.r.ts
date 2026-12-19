/**
 * hooks/resources/prod/Organizations.r.ts
 * The user's organizations, shared by every role: creating one (the setup
 * screen the dashboard gate shows when there is no current organization, and
 * the "New organization" screen) and switching the current one (the drawer).
 *
 *   useCreateOrganization()    mutate({ body: { name, legal_name, trn?, emirate? } })
 *   useSwitchOrganization()    mutate({ body: { organization_id } })
 *
 * The list of organizations and the current one come from `useMe()`
 * (`organizations[]`, `current_organization`), so there is no list query.
 *
 * What happens when the current organization changes (create and switch both
 * make a different organization current):
 *   1. navigate to /(dashboard): the open screen belongs to the old
 *      organization (an invoice that does not exist in the new one), and the
 *      user's role may differ, so the gate sends them to their home screen
 *   2. drop every cached query except /me and /meta, so nothing of the old
 *      organization can show up, even for a moment
 *   3. refetch /me; the gate keys the whole dashboard by the current
 *      organization's id, so it remounts with fresh state (tabs, filters, forms)
 * No app reload is needed.
 *
 * The create form shows 4xx (a TRN that is not valid, a name already taken)
 * inline, so its toast is off. Switching keeps the toast: there is no form.
 */
import { $api } from "@/api/query";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { router } from "expo-router";

/** Paths whose cache does not depend on the current organization. */
const ORGANIZATION_FREE = ["/me", "/meta"];

function resetOrganizationContext(queryClient: QueryClient) {
  router.replace("/(dashboard)");
  queryClient.removeQueries({
    predicate: (q) => !ORGANIZATION_FREE.includes(q.queryKey[1] as string),
  });
  return queryClient.invalidateQueries();
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();
  return $api.useMutation("post", "/organizations", {
    onSuccess: () => resetOrganizationContext(queryClient),
    meta: { skipGlobalError: true },
  });
}

export function useSwitchOrganization() {
  const queryClient = useQueryClient();
  return $api.useMutation("put", "/current-organization", {
    onSuccess: () => resetOrganizationContext(queryClient),
  });
}
