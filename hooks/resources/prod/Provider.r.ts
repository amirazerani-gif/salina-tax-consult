/**
 * hooks/resources/prod/Provider.r.ts
 * The service provider side: sign-up, registration status, dashboard,
 * marketplace, jobs and every action on a job. The job's VAT calculation uses
 * the hooks in Vat.r.ts inside <VatJobContext>.
 */
import { client, filePart, unwrap, type PickedFile } from "@/api/client";
import { nextLaravelPage } from "@/api/pagination";
import { $api } from "@/api/query";
import type { JsonBody, ResData, ResItem } from "@/api/types";
import { saveAndShare } from "@/lib/saveFile";
import { useAuthStore } from "@/stores/prod/auth.store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Constants from "expo-constants";
import { Platform } from "react-native";

export type ProviderJob = ResData<"/provider/jobs/{job}">;
export type ProviderJobRow = ResItem<"/provider/jobs">;
export type MarketJob = ResData<"/provider/marketplace/{job}">;
export type MarketJobRow = ResItem<"/provider/marketplace">;
export type OfferBody = JsonBody<"/provider/marketplace/{job}/offer", "post">;
export type MarketFilters = { service?: string; due?: string; sort?: string };

const jobOptions = (id: string) =>
  $api.queryOptions(
    "get",
    "/provider/jobs/{job}",
    { params: { path: { job: id } } },
    { select: (res) => res.data, meta: { reportErrors: true } },
  );
export const providerJobKey = (id: string) => jobOptions(id).queryKey;

// ─── Sign-up and registration ─────────────────────────────────

export const useProviderOptions = () =>
  $api.useQuery("get", "/provider-registration/options", undefined, {
    select: (res) => res.data,
    meta: { reportErrors: true },
  });

export const useProviderRegistration = () =>
  $api.useQuery("get", "/provider/registration", undefined, {
    select: (res) => res.data.profile,
    meta: { reportErrors: true },
  });

export type ProviderSignUp = {
  fields: Record<string, string>;
  categories: string[];
  documents: { kind: string; file: PickedFile }[];
};

/** Creates the account and the registration (multipart), then signs in. */
export function useProviderRegister() {
  return useMutation({
    mutationFn: async ({ fields, categories, documents }: ProviderSignUp) => {
      const form = new FormData();
      Object.entries(fields).forEach(([k, v]) => v && form.append(k, v));
      form.append("device_name", `${Constants.expoConfig?.name ?? "app"} ${Platform.OS}`);
      categories.forEach((c) => form.append("service_categories[]", c));
      documents.forEach((d, i) => {
        form.append(`documents[${i}][kind]`, d.kind);
        form.append(`documents[${i}][file]`, filePart(d.file));
      });
      const data = await unwrap(
        client.POST("/auth/provider-register", {
          body: form as never,
          bodySerializer: (body) => body as never,
        }),
      );
      await useAuthStore.getState().setSession(data.token);
    },
    meta: { skipGlobalError: true },
  });
}

// ─── Dashboard, marketplace, jobs ─────────────────────────────

export const useProviderDashboard = () =>
  $api.useQuery("get", "/provider/dashboard", undefined, {
    select: (res) => res.data,
    meta: { reportErrors: true },
  });

const clean = (o: object) => Object.fromEntries(Object.entries(o).filter(([, v]) => v));

export const useMarketplace = (filters: MarketFilters) =>
  $api.useInfiniteQuery(
    "get",
    "/provider/marketplace",
    { params: { query: clean(filters) } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => ({
        items: data.pages.flatMap((p) => p.data),
        services: data.pages[0]?.meta.services ?? [],
      }),
      meta: { reportErrors: true },
    },
  );

export const useMarketJob = (id: string) =>
  $api.useQuery(
    "get",
    "/provider/marketplace/{job}",
    { params: { path: { job: id } } },
    { select: (res) => res.data, meta: { reportErrors: true } },
  );

export const useProviderJobs = (tab: string) =>
  $api.useInfiniteQuery(
    "get",
    "/provider/jobs",
    { params: { query: { tab } } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => ({
        items: data.pages.flatMap((p) => p.data),
        tabs: data.pages[0]?.meta.tabs ?? [],
      }),
      meta: { reportErrors: true },
    },
  );

export const useProviderJob = (id: string) => useQuery(jobOptions(id));

/** After any write: the dashboard, both lists and, when given, the job. */
function useRefresh() {
  const queryClient = useQueryClient();
  return (job?: string) =>
    Promise.all(
      [
        $api.queryOptions("get", "/provider/dashboard").queryKey,
        $api.queryOptions("get", "/provider/jobs").queryKey,
        $api.queryOptions("get", "/provider/marketplace").queryKey,
        ...(job ? [providerJobKey(job)] : []),
      ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    );
}

export function useAcceptJob() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/provider/marketplace/{job}/accept", {
    onSuccess: () => refresh(),
  });
}

function useRefreshOffer() {
  const queryClient = useQueryClient();
  const refresh = useRefresh();
  return (job: string) =>
    Promise.all([
      refresh(),
      queryClient.invalidateQueries({
        queryKey: $api.queryOptions("get", "/provider/marketplace/{job}", {
          params: { path: { job } },
        }).queryKey,
      }),
    ]);
}

export function useSendOffer() {
  const refresh = useRefreshOffer();
  return $api.useMutation("post", "/provider/marketplace/{job}/offer", {
    onSuccess: (_r, v) => refresh(v.params.path.job),
    meta: { skipGlobalError: true },
  });
}

export function useWithdrawOffer() {
  const refresh = useRefreshOffer();
  return $api.useMutation("delete", "/provider/marketplace/{job}/offer", {
    onSuccess: (_r, v) => refresh(v.params.path.job),
  });
}

/** Every write on one job; each refreshes the job and the lists. */
export function useJobActions(job: string) {
  const refresh = useRefresh();
  const options = { onSuccess: () => refresh(job) };
  return {
    start: $api.useMutation("post", "/provider/jobs/{job}/start", options),
    requestDocuments: $api.useMutation("post", "/provider/jobs/{job}/request-documents", options),
    submit: $api.useMutation("post", "/provider/jobs/{job}/submit", options),
    message: $api.useMutation("post", "/provider/jobs/{job}/messages", options),
    connect: $api.useMutation("post", "/provider/jobs/{job}/connection", options),
    removeFile: $api.useMutation("delete", "/provider/jobs/{job}/files/{file}", options),
    attach: $api.useMutation("post", "/provider/jobs/{job}/calculation/attach", options),
  };
}

export function useUploadJobFile(job: string) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: async ({ category, file }: { category: string; file: PickedFile }) => {
      const form = new FormData();
      form.append("category", category);
      form.append("file", filePart(file));
      await client.POST("/provider/jobs/{job}/files", {
        params: { path: { job } },
        body: form as never,
        bodySerializer: (body) => body as never,
      });
    },
    onSuccess: () => refresh(job),
  });
}

export function useDownloadJobFile(job: string) {
  return useMutation({
    mutationFn: async ({ file, name }: { file: string; name: string }) => {
      const { data } = await client.GET("/provider/jobs/{job}/files/{file}", {
        params: { path: { job, file } },
        parseAs: "arrayBuffer",
      });
      await saveAndShare(data as unknown as ArrayBuffer, name);
    },
  });
}

/** The customer's FTA login. Every opening is recorded; it is never cached. */
export function useOpenCustomerLogin() {
  return $api.useMutation("post", "/provider/jobs/{job}/login", { gcTime: 0 });
}
