/**
 * hooks/resources/prod/owner/Team.r.ts
 * Who can access this organization: members, pending invitations and the
 * roles that can be given.
 *
 *   useTeam()                   { members, invitations, roles, is_owner }
 *   useInviteMember()           mutate({ body: { email, role } })
 *   useRevokeInvitation()       mutate({ params: { path: { invitation } } })
 *   useUpdateMemberRole()       mutate({ params: { path: { membership } }, body: { role } })
 *   useRemoveMember()           mutate({ params: { path: { membership } } })
 *
 * `membership` is the member's `id`, which the list sends as a number and
 * the path takes as a string: pass `String(member.id)`.
 *
 * Writes refresh the team and the billing page (its limits count users,
 * invitations included).
 */
import { $api } from "@/api/query";
import type { JsonBody, ResData } from "@/api/types";
import { useQueryClient } from "@tanstack/react-query";

export type Team = ResData<"/members">;
export type Role = JsonBody<"/members/invitations", "post">["role"];
export type TeamMember = Team["members"][number];
export type TeamInvitation = Team["invitations"][number];

const teamKey = () => $api.queryOptions("get", "/members").queryKey;

export const useTeam = () =>
  $api.useQuery("get", "/members", undefined, {
    select: (res) => res.data,
    meta: { reportErrors: true },
  });

function useRefreshAfterWrite() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: teamKey() }),
      queryClient.invalidateQueries({
        queryKey: $api.queryOptions("get", "/billing").queryKey,
      }),
    ]);
}

/** The invite form shows 4xx (an invalid or taken email) inline. */
export function useInviteMember() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/members/invitations", {
    onSuccess: () => refresh(),
    meta: { skipGlobalError: true },
  });
}

export function useRevokeInvitation() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("delete", "/members/invitations/{invitation}", {
    onSuccess: () => refresh(),
  });
}

export function useUpdateMemberRole() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("put", "/members/{membership}", {
    onSuccess: () => refresh(),
  });
}

export function useRemoveMember() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("delete", "/members/{membership}", {
    onSuccess: () => refresh(),
  });
}
