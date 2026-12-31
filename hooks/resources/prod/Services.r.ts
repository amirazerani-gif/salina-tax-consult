/**
 * hooks/resources/prod/Services.r.ts
 * Services the organization can buy: VAT Calculation Software (a paid access
 * period), the professional VAT service (packages, an expert does the work)
 * and e-invoicing setup (priced by offers). Orders are paid by card on
 * Stripe's page (see lib/checkout.ts); the request workspace carries the
 * steps, offers, documents, FTA login and messages.
 *
 *   useServices()                     catalogue + meta (software_access, card_payment, can_manage)
 *   useService(id)                    one service with packages, required documents, form options
 *   useOrderSoftware()                mutate({ params: { path: { service } } }) → order with checkout_url
 *   useCreateServiceRequest()         mutate({ params, body })
 *   useServiceRequests() / useServiceOrders()   infinite lists
 *   useServiceRequest(id, { poll })   one request; poll while a payment is being confirmed
 *   useAcceptOffer() / useApproveRequest() / useRequestRevision() / useDisputeRequest() / useCancelRequest()
 *   useSendServiceMessage()
 *   useUploadServiceFiles()           multipart, several files
 *   useSaveServiceLogin() / useDeleteServiceLogin()   the FTA (EmaraTax) login
 *   useDownloadServiceFile()          a document or deliverable → share sheet
 *   useVerifyPayment()                confirms a card payment after the checkout page (see CardPayment.r.ts)
 *   usePayOrder() / useCancelOrder()  pay again (new checkout_url) or cancel a pending order
 *
 *   useCancelPlan()                   stops the monthly or yearly plan at the end of its period
 */
import { client, filePart, type PickedFile } from "@/api/client";
import { nextLaravelPage } from "@/api/pagination";
import { $api } from "@/api/query";
import type { JsonBody, ResData, ResItem } from "@/api/types";
import { saveAndShare } from "@/lib/saveFile";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export type Service = ResItem<"/services">;
export type ServiceDetail = ResData<"/services/{service}">;
export type ServiceRequestRow = ResItem<"/services/requests">;
export type ServiceRequest = ResData<"/services/requests/{serviceRequest}">;
export type ServiceOrder = ResItem<"/services/orders">;
export type ServiceRequestBody = JsonBody<"/services/{service}/request", "post">;

const requestKey = (id: string) =>
  $api.queryOptions("get", "/services/requests/{serviceRequest}", {
    params: { path: { serviceRequest: id } },
  }).queryKey;
const requestsKey = () => $api.queryOptions("get", "/services/requests").queryKey;
const ordersKey = () => $api.queryOptions("get", "/services/orders").queryKey;
const servicesKey = () => $api.queryOptions("get", "/services").queryKey;
const vatKey = () => $api.queryOptions("get", "/vat/calculations").queryKey;

/** Refreshes everything a service write can change. */
export function useRefresh() {
  const queryClient = useQueryClient();
  return (id?: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: requestsKey() }),
      queryClient.invalidateQueries({ queryKey: ordersKey() }),
      queryClient.invalidateQueries({ queryKey: servicesKey() }),
      queryClient.invalidateQueries({ queryKey: vatKey() }),
      id ? queryClient.invalidateQueries({ queryKey: requestKey(id) }) : undefined,
    ]);
}

export const useServices = () =>
  $api.useQuery("get", "/services", undefined, {
    select: (res) => ({
      items: res.data,
      softwareAccess: res.meta.software_access,
      cardPayment: res.meta.card_payment,
      paymentInstructions: res.meta.payment_instructions,
      team: res.meta.team,
      canManage: res.meta.can_manage,
    }),
    meta: { reportErrors: true },
  });

export const useService = (id: string | undefined) =>
  $api.useQuery(
    "get",
    "/services/{service}",
    { params: { path: { service: id ?? "" } } },
    {
      enabled: !!id,
      select: (res) => ({ service: res.data, ...res.meta }),
      meta: { reportErrors: true },
    },
  );

export function useOrderSoftware() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/services/{service}/order", {
    onSuccess: () => refresh(),
  });
}

export function useCreateServiceRequest() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/services/{service}/request", {
    onSuccess: () => refresh(),
    meta: { skipGlobalError: true },
  });
}

export function useServiceRequests() {
  return $api.useInfiniteQuery(
    "get",
    "/services/requests",
    { params: { query: { per_page: 20 } } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => data.pages.flatMap((p) => p.data),
      meta: { reportErrors: true },
    },
  );
}

export function useServiceOrders() {
  return $api.useInfiniteQuery(
    "get",
    "/services/orders",
    { params: { query: { per_page: 20 } } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => data.pages.flatMap((p) => p.data),
      meta: { reportErrors: true },
    },
  );
}

/** `poll` re-checks every 4 seconds: used while a card payment is being confirmed. */
export const useServiceRequest = (id: string | undefined, opts?: { poll?: boolean }) =>
  $api.useQuery(
    "get",
    "/services/requests/{serviceRequest}",
    { params: { path: { serviceRequest: id ?? "" } } },
    {
      enabled: !!id,
      select: (res) => ({ request: res.data, ...res.meta }),
      refetchInterval: opts?.poll ? 4000 : false,
      meta: { reportErrors: true },
    },
  );

export function useAcceptOffer() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/services/requests/{serviceRequest}/offer", {
    onSuccess: (_r, v) => refresh(v.params.path.serviceRequest),
  });
}
export function useCancelPlan() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/services/requests/{serviceRequest}/plan/cancel", {
    onSuccess: (_r, v) => refresh(v.params.path.serviceRequest),
    meta: { skipGlobalError: true },
  });
}
export function useApproveRequest() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/services/requests/{serviceRequest}/approve", {
    onSuccess: (_r, v) => refresh(v.params.path.serviceRequest),
  });
}
export function useRequestRevision() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/services/requests/{serviceRequest}/revision", {
    onSuccess: (_r, v) => refresh(v.params.path.serviceRequest),
    meta: { skipGlobalError: true },
  });
}
export function useDisputeRequest() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/services/requests/{serviceRequest}/dispute", {
    onSuccess: (_r, v) => refresh(v.params.path.serviceRequest),
    meta: { skipGlobalError: true },
  });
}
export function useCancelRequest() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/services/requests/{serviceRequest}/cancel", {
    onSuccess: (_r, v) => refresh(v.params.path.serviceRequest),
    meta: { skipGlobalError: true },
  });
}
export function useSendServiceMessage() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/services/requests/{serviceRequest}/messages", {
    onSuccess: (_r, v) => refresh(v.params.path.serviceRequest),
    meta: { skipGlobalError: true },
  });
}

export function useUploadServiceFiles() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: async ({
      id,
      category,
      note,
      files,
    }: {
      id: string;
      category: string;
      note?: string;
      files: PickedFile[];
    }) => {
      const form = new FormData();
      form.append("category", category);
      if (note) form.append("note", note);
      for (const f of files) {
        form.append("files[]", filePart(f));
      }
      const { data } = await client.POST("/services/requests/{serviceRequest}/files", {
        params: { path: { serviceRequest: id } },
        body: form as never,
        bodySerializer: (body) => body as never,
      });
      return data;
    },
    onSuccess: (_r, v) => refresh(v.id),
  });
}

export function useSaveServiceLogin() {
  const refresh = useRefresh();
  return $api.useMutation("put", "/services/requests/{serviceRequest}/login", {
    onSuccess: (_r, v) => refresh(v.params.path.serviceRequest),
    meta: { skipGlobalError: true },
  });
}
export function useDeleteServiceLogin() {
  const refresh = useRefresh();
  return $api.useMutation("delete", "/services/requests/{serviceRequest}/login", {
    onSuccess: (_r, v) => refresh(v.params.path.serviceRequest),
  });
}

/** A new payment link for an order that has not been paid. */
export function usePayOrder() {
  return $api.useMutation("post", "/services/orders/{order}/pay");
}
/** Asks the backend (and Stripe) whether the card payment went through; records it. */
export function useVerifyPayment() {
  return $api.useMutation("post", "/services/orders/{order}/verify-payment", {
    meta: { skipGlobalError: true },
  });
}
export function useCancelOrder() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/services/orders/{order}/cancel", {
    onSuccess: () => refresh(),
  });
}

export function useDownloadServiceFile() {
  return useMutation({
    mutationFn: async ({ id, file, name }: { id: string; file: string; name: string }) => {
      const { data } = await client.GET(
        "/services/requests/{serviceRequest}/files/{file}",
        { params: { path: { serviceRequest: id, file } }, parseAs: "arrayBuffer" },
      );
      await saveAndShare(data as ArrayBuffer, name);
    },
  });
}
