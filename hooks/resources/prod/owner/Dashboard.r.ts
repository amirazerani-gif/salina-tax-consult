/**
 * hooks/resources/prod/owner/Dashboard.r.ts
 * The organization dashboard (GET /dashboard): setup checklist, what needs
 * attention, last-30-days numbers, the document pipeline, the monthly chart,
 * recent documents and plan usage, all in one response.
 *
 *   const { data, refetch, isRefetching } = useDashboard();
 *
 * `data.can` says which quick actions the user has (create_invoice,
 * manage_participants), so screens do not guess from the role.
 */
import { $api } from "@/api/query";
import type { ResData } from "@/api/types";
import { useQuery } from "@tanstack/react-query";

export type Dashboard = ResData<"/dashboard">;

export const dashboardOptions = () =>
  $api.queryOptions("get", "/dashboard", undefined, {
    select: (res) => res.data,
    meta: { reportErrors: true },
  });

export const useDashboard = () => useQuery(dashboardOptions());
