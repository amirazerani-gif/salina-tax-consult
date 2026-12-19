/**
 * components/permissions/can.tsx
 * Wrap a component that only some users may see; it renders its children
 * when the user has the permission and nothing (or `fallback`) when not.
 *
 *   <Can permission="invoices.create">
 *     <Button title="New invoice" … />
 *   </Can>
 *
 *   <Can permission={["invoices.submit", "invoices.create"]} mode="any" fallback={<Hint />}>
 *
 *   permission  one permission or an array (see lib/permissions.ts)
 *   mode        "all" (default): every listed permission; "any": at least one
 *   fallback    shown instead when not allowed (default nothing)
 *
 * For a decision in code (hiding a menu row, skipping a request) use
 * `usePermissions().can(…)`. This only hides UI: the backend enforces.
 */
import { usePermissions } from "@/hooks/resources/prod/Permissions.r";
import type { PermissionMode, PermissionRequirement } from "@/lib/permissions";
import React from "react";

export function Can({
  permission,
  mode = "all",
  fallback = null,
  children,
}: {
  permission: PermissionRequirement;
  mode?: PermissionMode;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { can } = usePermissions();
  return <>{can(permission, mode) ? children : fallback}</>;
}
