/**
 * lib/dashboardPath.ts
 * Builds a route inside the dashboard the user is in. The shared screens are
 * rendered by every role's dashboard, but the routes live in each role's own
 * folder (app/(dashboard)/owner, …/accountant, …), so a screen cannot write
 * "/(dashboard)/owner/invoices"; it writes dashboardPath("invoices").
 *
 *   router.push(dashboardPath("createInvoice"))
 *   router.push({ pathname: dashboardPath("invoiceDetails/[id]"), params: { id } })
 *   <TextLink href={dashboardPath("legal-entities")}>
 *   dashboardPath()                       the dashboard's home
 *
 * The dashboard gate (app/(dashboard)/_layout.tsx) sets the group from the
 * user's role on every render, before any dashboard screen renders. It is a
 * plain module value because routes are built in press handlers, outside
 * React. The result is loosely typed on purpose: the typed-routes union
 * cannot know the group.
 */
let group = "owner";

export function setDashboardGroup(next: string) {
  group = next;
}

export function dashboardPath(path = ""): any {
  const rest = path.replace(/^\//, "");
  return rest ? `/(dashboard)/${group}/${rest}` : `/(dashboard)/${group}`;
}

