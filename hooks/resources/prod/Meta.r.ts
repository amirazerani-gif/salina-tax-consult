/**
 * hooks/resources/prod/Meta.r.ts
 * Public app configuration from GET /meta: the phone countries, password
 * rules, roles, statuses and other lists the backend owns. No sign-in
 * needed, so it also serves the public register form.
 *
 *   const { data: meta } = useMeta();
 *
 * The lists change with deployments, not with usage, so they are cached for
 * an hour. A failed fetch is not toasted: forms fall back to defaults.
 */
import { $api } from "@/api/query";
import type { ResData } from "@/api/types";
import { useQuery } from "@tanstack/react-query";

export type Meta = ResData<"/meta">;
export type PhoneCountry = Meta["phone_countries"][number];

/** Used until /meta arrives, or if it cannot be reached. */
export const DEFAULT_PASSWORD_RULES: Meta["password_rules"] = {
  min_length: 8,
  letters: true,
  numbers: true,
};

export const metaOptions = () =>
  $api.queryOptions("get", "/meta", undefined, {
    select: (res) => res.data, // strips the { data } envelope
    staleTime: 60 * 60 * 1000,
  });

export function useMeta() {
  return useQuery(metaOptions());
}
