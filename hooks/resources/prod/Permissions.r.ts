/**
 * hooks/resources/prod/Permissions.r.ts
 * The signed-in user's permissions in the current organization, read from
 * /me (`current_organization.permissions`) and mapped by lib/permissions.ts.
 * Server state, like the rest of /me: nothing is stored.
 *
 *   const { can, ready } = usePermissions();
 *   can("invoices.create")                         // one
 *   can(["invoices.create", "invoices.submit"])    // all of them
 *   can([...], "any")                              // at least one
 *
 * `can` is false until /me has loaded (`ready` tells them apart), so a
 * guarded component never flashes before the answer is known. Components
 * usually use <Can> (components/permissions/can.tsx) instead.
 */
import { useMe } from "@/hooks/resources/prod/User.r";
import {
  buildPermissionMap,
  isAllowed,
  type PermissionMode,
  type PermissionRequirement,
} from "@/lib/permissions";
import { useCallback, useMemo } from "react";

export function usePermissions() {
  const { data: me } = useMe();
  const permissions = me?.current_organization?.permissions;
  const map = useMemo(() => buildPermissionMap(permissions), [permissions]);
  const can = useCallback(
    (required: PermissionRequirement, mode?: PermissionMode) =>
      isAllowed(map, required, mode),
    [map],
  );
  return { can, map, ready: !!me };
}
