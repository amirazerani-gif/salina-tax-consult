/**
 * hooks/resources/prod/User.r.ts
 * The signed-in user ("me"). This is server state, so it lives in TanStack
 * Query rather than in the auth store.
 *
 *   useMe()   the current user; only runs while authenticated
 *
 * /me carries what the app needs to branch on: `email_verified`,
 * `two_factor_enabled` / `two_factor_required`, `current_organization`, and
 * `organizations[]` with the user's role and permissions in each one.
 * Roles are server state, so guards and screens read them from here.
 *
 * `reportErrors` is set because a failed fetch has no form to report into
 * and should be visible.
 */
import { $api } from "@/api/query";
import type { ResData } from "@/api/types";
import { useAuthStore } from "@/stores/prod/auth.store";
import { useQuery } from "@tanstack/react-query";

export type Me = ResData<"/me">;
export type MeOrganization = Me["organizations"][number];

export const meOptions = () =>
  $api.queryOptions("get", "/me", undefined, {
    select: (res) => res.data, // strips the { data } envelope
    meta: { reportErrors: true },
  });

export function useMe() {
  const status = useAuthStore((s) => s.status);
  return useQuery({ ...meOptions(), enabled: status === "authed" });
}
