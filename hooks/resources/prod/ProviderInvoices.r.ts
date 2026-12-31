/** Invoices the provider issues to their own customers. */
import { client } from "@/api/client";
import { $api } from "@/api/query";
import type { JsonBody, ResData } from "@/api/types";
import { saveAndShare } from "@/lib/saveFile";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export type ProviderInvoice = ResData<"/provider/invoices/{invoice}">;
export type InvoiceBody = JsonBody<"/provider/invoices", "post">;
export type PaymentBody = JsonBody<"/provider/invoices/{invoice}/payments", "post">;
export type InvoiceFilters = { status?: string; customer?: string; q?: string };

export const useInvoices = (filters: InvoiceFilters) =>
  $api.useQuery(
    "get",
    "/provider/invoices",
    { params: { query: Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) } },
    { meta: { reportErrors: true } },
  );

export const useInvoiceOptions = () =>
  $api.useQuery("get", "/provider/invoices/form-options", undefined, {
    select: (res) => res.data,
    meta: { reportErrors: true },
  });

export const useInvoice = (id: string | undefined) =>
  $api.useQuery(
    "get",
    "/provider/invoices/{invoice}",
    { params: { path: { invoice: id ?? "" } } },
    { enabled: !!id, select: (res) => res.data, meta: { reportErrors: true } },
  );

function useRefresh() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      ["/provider/invoices", "/provider/invoices/{invoice}", "/provider/customers/{customer}"].map((path) =>
        queryClient.invalidateQueries({ queryKey: ["get", path] }),
      ),
    );
}

export function useSaveInvoice() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: async ({ id, body }: { id?: string; body: InvoiceBody }) => {
      const res = id
        ? await client.PUT("/provider/invoices/{invoice}", { params: { path: { invoice: id } }, body })
        : await client.POST("/provider/invoices", { body });
      return res.data!;
    },
    onSuccess: refresh,
    meta: { skipGlobalError: true },
  });
}

export function useInvoiceActions() {
  const refresh = useRefresh();
  const queryClient = useQueryClient();
  const options = { onSuccess: refresh };
  return {
    issue: $api.useMutation("post", "/provider/invoices/{invoice}/issue", options),
    share: $api.useMutation("post", "/provider/invoices/{invoice}/share", options),
    cancel: $api.useMutation("post", "/provider/invoices/{invoice}/cancel", options),
    pay: $api.useMutation("post", "/provider/invoices/{invoice}/payments", options),
    voidPayment: $api.useMutation("post", "/provider/invoices/{invoice}/payments/{payment}/void", options),
    remove: $api.useMutation("delete", "/provider/invoices/{invoice}", {
      // The deleted draft must not be fetched again.
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["get", "/provider/invoices"] }),
    }),
  };
}

export function useDownloadInvoicePdf() {
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { data } = await client.GET("/provider/invoices/{invoice}/pdf", {
        params: { path: { invoice: id } },
        parseAs: "arrayBuffer",
      });
      await saveAndShare(data as unknown as ArrayBuffer, `${name}.pdf`, "application/pdf");
    },
  });
}
