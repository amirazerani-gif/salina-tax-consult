/**
 * lib/permissions.ts
 * The permission vocabulary and the mapper from what the backend sends to
 * something the UI can ask. The backend gives each organization membership
 * a list of permission strings (`me.current_organization.permissions`);
 * these are the ones the app knows. Roles are just bundles of them:
 *
 *   owner       everything below
 *   admin       all but billing.manage and organization.export
 *   accountant  participants.*, invoices.view/create/submit, audit.view
 *   member      participants.*, invoices.view/create
 *   viewer      participants.view, invoices.view
 *
 * The app asks for a permission, never for a role, so a role's bundle can
 * change on the backend without touching the screens.
 *
 *   buildPermissionMap(["invoices.view", …])   → { "invoices.view": true, "invoices.create": false, … }
 *   isAllowed(map, "invoices.create")          → boolean
 *   isAllowed(map, ["invoices.create", "invoices.submit"], "any")
 *
 * This only decides what is shown. The backend enforces permissions.
 */
export const PERMISSIONS = [
  "organization.manage",
  "members.manage",
  "legal-entities.manage",
  "participants.view",
  "participants.manage",
  "invoices.view",
  "invoices.create",
  "invoices.submit",
  "audit.view",
  "billing.manage",
  "organization.export",
] as const;

export type Permission = (typeof PERMISSIONS)[number];
export type PermissionMap = Record<Permission, boolean>;

/** A permission, or several: all of them (default) or any one of them. */
export type PermissionRequirement = Permission | readonly Permission[];
export type PermissionMode = "all" | "any";

export function buildPermissionMap(granted: readonly string[] = []): PermissionMap {
  const set = new Set(granted);
  return Object.fromEntries(
    PERMISSIONS.map((p) => [p, set.has(p)]),
  ) as PermissionMap;
}

export function isAllowed(
  map: PermissionMap,
  required: PermissionRequirement,
  mode: PermissionMode = "all",
): boolean {
  const list = typeof required === "string" ? [required] : required;
  return mode === "any" ? list.some((p) => map[p]) : list.every((p) => map[p]);
}
