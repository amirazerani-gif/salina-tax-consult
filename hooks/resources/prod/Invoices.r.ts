/**
 * hooks/resources/prod/Invoices.r.ts
 * Invoices and credit notes: the list, one document, the create/edit form's
 * options and every action on a document.
 *
 *   useInvoices(filters)         infinite list (search, type, status, sending)
 *   useInvoice(id)               one document with parties, lines, versions,
 *                                history and `can` (which actions are allowed)
 *   useInvoiceFormOptions()      sellers, customers, currencies, VAT, units
 *   useCreateInvoice()           mutate({ body })
 *   useUpdateInvoice()           mutate({ params: { path: { invoice } }, body })
 *   useFinalizeInvoice()         mutate({ params: { path: { invoice } } })
 *   useReopenInvoice()           mutate({ params: { path: { invoice } }, body: { reason } })
 *   useSubmitInvoice()           mutate({ params: { path: { invoice } } })
 *   useCreateCreditNote()        mutate({ params: { path: { invoice } } }) → a credit note draft
 *   useRefreshInvoiceStatus()    mutate({ params: { path: { invoice } } }) asks the partner for the latest status
 *   useDeleteInvoice()           mutate({ params: { path: { invoice } } }) (drafts never finalised)
 *   useDownloadInvoiceVersion()  mutate({ invoiceId, version }) → saves and shares the JSON
 *
 * Every write invalidates the list, the document and the dashboard, which
 * show the same numbers. Form hooks set `skipGlobalError` so the form shows
 * 4xx inline; the action hooks (finalise, reopen, submit) leave the toast on.
 *
 * Received documents have their own resource (Received.r.ts).
 */
import { client } from "@/api/client";
import { nextLaravelPage } from "@/api/pagination";
import { $api } from "@/api/query";
import type { JsonBody, ResData, ResItem } from "@/api/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { dashboardOptions } from "./Dashboard.r";

export type InvoiceListItem = ResItem<"/invoices">;
export type InvoiceDetail = ResData<"/invoices/{invoice}">;
export type Invoice = InvoiceDetail["invoice"];
export type InvoiceLine = Invoice["lines"][number];
export type InvoiceVersion = InvoiceDetail["versions"][number];
export type InvoiceFormOptions = ResData<"/invoices/form-options">;
export type InvoiceBody = JsonBody<"/invoices", "post">;

export type InvoiceFilters = {
  q?: string;
  /** A document type value from /meta `document_types`. */
  type?: string;
  /** An invoice status value from /meta `invoice_statuses`. */
  status?: string;
  /** A value from /meta `invoice_sending_filters`. */
  sending?: string;
};

const PER_PAGE = 20;

const listKey = () => $api.queryOptions("get", "/invoices").queryKey;

// ─── Reads ────────────────────────────────────────────────────

/** Infinite list. Empty filters are left out of the request. */
export function useInvoices(filters: InvoiceFilters = {}) {
  const query = Object.fromEntries(
    Object.entries({ ...filters, per_page: PER_PAGE }).filter(
      ([, v]) => v !== undefined && v !== "",
    ),
  );
  return $api.useInfiniteQuery(
    "get",
    "/invoices",
    { params: { query } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => ({
        items: data.pages.flatMap((page) => page.data),
        total: data.pages[0]?.meta.total ?? 0,
        canCreate: data.pages[0]?.meta.can_create ?? false,
      }),
      meta: { reportErrors: true },
    },
  );
}

export const invoiceOptions = (id: string) =>
  $api.queryOptions(
    "get",
    "/invoices/{invoice}",
    { params: { path: { invoice: id } } },
    { select: (res) => res.data, meta: { reportErrors: true } },
  );

export const useInvoice = (id: string | undefined) =>
  useQuery({ ...invoiceOptions(id ?? ""), enabled: !!id });

/** Lists for the form's selects. Changes rarely, so it is cached for 5 minutes. */
export const useInvoiceFormOptions = () =>
  $api.useQuery("get", "/invoices/form-options", undefined, {
    select: (res) => res.data,
    staleTime: 5 * 60 * 1000,
    meta: { reportErrors: true },
  });

// ─── Writes ───────────────────────────────────────────────────

/** Refreshes everything that shows this document's numbers or status. */
function useRefreshAfterWrite() {
  const queryClient = useQueryClient();
  return (id?: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: listKey() }),
      queryClient.invalidateQueries({ queryKey: dashboardOptions().queryKey }),
      id
        ? queryClient.invalidateQueries({ queryKey: invoiceOptions(id).queryKey })
        : undefined,
    ]);
}

export function useCreateInvoice() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/invoices", {
    onSuccess: (res) => refresh(res.data.invoice.id),
    meta: { skipGlobalError: true },
  });
}

export function useUpdateInvoice() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("put", "/invoices/{invoice}", {
    onSuccess: (_res, vars) => refresh(vars.params.path.invoice),
    meta: { skipGlobalError: true },
  });
}

export function useFinalizeInvoice() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/invoices/{invoice}/finalize", {
    onSuccess: (_res, vars) => refresh(vars.params.path.invoice),
  });
}

/** The reopen form shows 4xx (a missing reason) inline, so the toast is off. */
export function useReopenInvoice() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/invoices/{invoice}/reopen", {
    onSuccess: (_res, vars) => refresh(vars.params.path.invoice),
    meta: { skipGlobalError: true },
  });
}

export function useSubmitInvoice() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/invoices/{invoice}/submit", {
    onSuccess: (_res, vars) => refresh(vars.params.path.invoice),
  });
}

/**
 * Creates a credit note draft copying an invoice's lines (`can.creditNote`).
 * The invoice's own `credit_notes` list changes, so it is refreshed too.
 */
export function useCreateCreditNote() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/invoices/{invoice}/credit-note", {
    onSuccess: (_res, vars) => refresh(vars.params.path.invoice),
  });
}

/** Asks the partner for the document's latest sending status (`can.refresh`). */
export function useRefreshInvoiceStatus() {
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("post", "/invoices/{invoice}/refresh-status", {
    onSuccess: (_res, vars) => refresh(vars.params.path.invoice),
  });
}

/**
 * Deletes a draft that was never finalised (`can.delete`). The document no
 * longer exists, so its cache entry is removed rather than refetched (that
 * would 404); the list, the dashboard and, for a credit note, the invoice it
 * credited are refreshed.
 */
export function useDeleteInvoice() {
  const queryClient = useQueryClient();
  const refresh = useRefreshAfterWrite();
  return $api.useMutation("delete", "/invoices/{invoice}", {
    onSuccess: (_res, vars) => {
      queryClient.removeQueries({
        queryKey: invoiceOptions(vars.params.path.invoice).queryKey,
      });
      return refresh();
    },
  });
}

// ─── JSON download ────────────────────────────────────────────

/**
 * Downloads one version's JSON and opens the share sheet (save to Files,
 * send, copy…). The endpoint answers `application/octet-stream`, so the body
 * is read as text and written to the cache folder before sharing.
 *
 * `version` is the version's `id` from `versions[]`. If the backend expects
 * the version number instead, pass `String(version.version_number)`.
 */
export function useDownloadInvoiceVersion() {
  return useMutation({
    mutationFn: async ({
      invoiceId,
      version,
      fileName,
    }: {
      invoiceId: string;
      version: string;
      fileName: string;
    }) => {
      const { data } = await client.GET(
        "/invoices/{invoice}/versions/{version}",
        {
          params: { path: { invoice: invoiceId, version } },
          parseAs: "text",
        },
      );
      const file = new File(Paths.cache, fileName);
      if (file.exists) file.delete();
      file.create();
      file.write(String(data ?? ""));
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
          mimeType: "application/json",
          UTI: "public.json",
          dialogTitle: fileName,
        });
      }
    },
  });
}
