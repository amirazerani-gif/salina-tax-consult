/** The provider's own customers: list, invitations, one customer and requests made for them. */
import { client } from "@/api/client";
import { $api } from "@/api/query";
import type { JsonBody, ResData } from "@/api/types";
import { saveAndShare } from "@/lib/saveFile";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export type CustomerDetail = ResData<"/provider/customers/{customer}">;
export type InviteBody = JsonBody<"/provider/customers/invitations", "post">;
export type RequestForBody = JsonBody<"/provider/customers/{customer}/requests", "post">;

const listKey = () => $api.queryOptions("get", "/provider/customers").queryKey;

export const useCustomers = () =>
  $api.useQuery("get", "/provider/customers", undefined, { meta: { reportErrors: true } });

export const useCustomer = (id: string) =>
  $api.useQuery(
    "get",
    "/provider/customers/{customer}",
    { params: { path: { customer: id } } },
    { select: (res) => res.data, meta: { reportErrors: true } },
  );

function useRefresh() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [listKey(), ["get", "/provider/customers/{customer}"]].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
}

export function useInviteCustomer() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/provider/customers/invitations", {
    onSuccess: refresh,
    meta: { skipGlobalError: true },
  });
}

export function useResendInvitation() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/provider/customers/invitations/{invitation}/resend", { onSuccess: refresh });
}

export function useCancelInvitation() {
  const refresh = useRefresh();
  return $api.useMutation("delete", "/provider/customers/invitations/{invitation}", { onSuccess: refresh });
}

export function useRequestForCustomer() {
  const refresh = useRefresh();
  return $api.useMutation("post", "/provider/customers/{customer}/requests", {
    onSuccess: refresh,
    meta: { skipGlobalError: true },
  });
}

export function useDownloadSharedFile(customer: string) {
  return useMutation({
    mutationFn: async ({ file, name }: { file: string; name: string }) => {
      const { data } = await client.GET("/provider/customers/{customer}/drive/{file}", {
        params: { path: { customer, file } },
        parseAs: "arrayBuffer",
      });
      await saveAndShare(data as unknown as ArrayBuffer, name);
    },
  });
}
