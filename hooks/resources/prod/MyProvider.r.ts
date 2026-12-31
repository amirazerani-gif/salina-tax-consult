/**
 * hooks/resources/prod/MyProvider.r.ts
 * The customer's side of a provider relationship: the provider's details and
 * the invoices they send. Only for invited companies (see useHasProvider).
 */
import { client } from "@/api/client";
import { nextLaravelPage } from "@/api/pagination";
import { $api } from "@/api/query";
import type { ResData } from "@/api/types";
import { toast } from "@/components/ui/toast";
import { startCheckout } from "@/lib/checkout";
import { saveAndShare } from "@/lib/saveFile";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export type MyProvider = ResData<"/my-provider">;
export type ReceivedInvoice = ResData<"/provider-invoices/{invoice}">;

export const useMyProvider = () =>
  $api.useQuery("get", "/my-provider", undefined, {
    select: (res) => res.data,
    meta: { reportErrors: true },
  });

export const useReceivedInvoices = () =>
  $api.useInfiniteQuery(
    "get",
    "/provider-invoices",
    { params: { query: { per_page: 20 } } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => ({
        items: data.pages.flatMap((p) => p.data),
        outstanding: data.pages[0]?.meta.outstanding,
      }),
      meta: { reportErrors: true },
    },
  );

export const useReceivedInvoice = (id: string) =>
  $api.useQuery(
    "get",
    "/provider-invoices/{invoice}",
    { params: { path: { invoice: id } } },
    { select: (res) => res.data, meta: { reportErrors: true } },
  );

export function useDownloadReceivedPdf() {
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { data } = await client.GET("/provider-invoices/{invoice}/pdf", {
        params: { path: { invoice: id } },
        parseAs: "arrayBuffer",
      });
      await saveAndShare(data as unknown as ArrayBuffer, `${name}.pdf`, "application/pdf");
    },
  });
}

/** Card payment on the website; once the window closes the server is asked whether it went through. */
export function usePayReceivedInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (invoice: string) => {
      const params = { params: { path: { invoice } } };
      const link = await client.POST("/provider-invoices/{invoice}/pay", params);
      await startCheckout(link.data!.data.checkout_url);
      for (let i = 0; i < 4; i++) {
        // A failed check is not a failed payment: try again.
        const res = await client.POST("/provider-invoices/{invoice}/verify-payment", params).catch(() => null);
        if (res?.data?.data.payment_status === "paid") return true;
        if (i < 3) await new Promise((r) => setTimeout(r, 2000));
      }
      return false;
    },
    onSuccess: (paid) => {
      if (paid) toast.success("Payment received");
      else toast.show({ type: "warning", title: "Payment not confirmed yet", message: "Pull to refresh in a moment." });
    },
    onSettled: () =>
      Promise.all(
        ["/provider-invoices", "/provider-invoices/{invoice}", "/my-provider"].map((path) =>
          queryClient.invalidateQueries({ queryKey: ["get", path] }),
        ),
      ),
  });
}
