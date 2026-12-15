/**
 * hooks/resources/prod/Sessions.r.ts
 * The signed-in user's active sessions (one per device token).
 *
 *   useSessions()            list; `is_current` marks this device
 *   useRevokeSession()       sign one device out: mutate({ params: { path: { session: "12" } } })
 *   useLogoutAll()           sign every device out, this one included
 *
 * Revoking another device refreshes the list. Logging out everywhere ends the
 * local session too, even if the request fails.
 */
import { $api } from "@/api/query";
import { useAuthStore } from "@/stores/prod/auth.store";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export const sessionsOptions = () =>
  $api.queryOptions("get", "/auth/sessions", undefined, {
    select: (res) => res.data,
    meta: { reportErrors: true },
  });

export function useSessions() {
  const status = useAuthStore((s) => s.status);
  return useQuery({ ...sessionsOptions(), enabled: status === "authed" });
}

export function useRevokeSession() {
  const queryClient = useQueryClient();
  return $api.useMutation("delete", "/auth/sessions/{session}", {
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: sessionsOptions().queryKey }),
  });
}

export function useLogoutAll() {
  return $api.useMutation("post", "/auth/logout-all", {
    onSettled: () => useAuthStore.getState().clearSession(),
  });
}
