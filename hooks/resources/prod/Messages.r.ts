/**
 * hooks/resources/prod/Messages.r.ts
 * Chat between a provider and the customers they invited. One set of hooks for
 * both sides: /provider/messages in the provider area, /messages elsewhere.
 * A company has a provider when `meta.has_provider` is true; self-registered
 * companies get false and see no chat, "My provider" or provider invoices.
 */
import { client, filePart, type PickedFile } from "@/api/client";
import { $api } from "@/api/query";
import type { ResData } from "@/api/types";
import { saveAndShare } from "@/lib/saveFile";
import { useMe } from "./User.r";
import { useSegments } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

const POLL_MS = 10_000;

export type Thread = ResData<"/provider/messages/{conversation}">;

export function useMessagingSide() {
  const segments = useSegments() as string[];
  return segments[1] === "provider" ? "provider" : "customer";
}
type Side = ReturnType<typeof useMessagingSide>;

const listPath = (side: Side) => (side === "provider" ? "/provider/messages" : "/messages") as "/messages";
const threadPath = (side: Side) => `${listPath(side)}/{conversation}` as "/messages/{conversation}";

const listKey = (side: Side) => $api.queryOptions("get", listPath(side)).queryKey;
const threadOptions = (side: Side, id: string) =>
  $api.queryOptions(
    "get",
    threadPath(side),
    { params: { path: { conversation: id } } },
    { select: (res) => res.data, meta: { reportErrors: true } },
  );

/** Whether the current company was brought in by a provider (invited). */
export function useHasProvider() {
  const { data: me } = useMe();
  const { data } = $api.useQuery("get", "/messages", undefined, {
    enabled: !!me?.current_organization,
    select: (res) => res.meta.has_provider,
  });
  return data === true;
}

export function useConversations(q?: string, enabled = true) {
  const side = useMessagingSide();
  const params = q ? { params: { query: { q } } } : undefined;
  const provider = $api.useQuery("get", "/provider/messages", params, {
    enabled: enabled && side === "provider",
  });
  const customer = $api.useQuery("get", "/messages", params, {
    enabled: enabled && side === "customer",
  });
  return { side, provider, customer, query: side === "provider" ? provider : customer };
}

export function useUnreadMessages(enabled: boolean) {
  const { data } = useConversations(undefined, enabled).query;
  return data?.data.reduce((sum, c) => sum + c.unread, 0) ?? 0;
}

/** Mounted once by each dashboard navigator: polls, and refreshes changed threads. */
export function useMessagePolling() {
  const side = useMessagingSide();
  const hasProvider = useHasProvider();
  const queryClient = useQueryClient();
  const { data } = $api.useQuery("get", listPath(side), undefined, {
    enabled: side === "provider" || hasProvider,
    refetchInterval: POLL_MS,
  });
  const seen = useRef(new Map<string, string>());
  useEffect(() => {
    for (const c of data?.data ?? []) {
      if (seen.current.get(c.id) !== c.last_message_at) {
        void queryClient.invalidateQueries({ queryKey: threadOptions(side, c.id).queryKey });
        seen.current.set(c.id, c.last_message_at);
      }
    }
  }, [data, side, queryClient]);
}

/** `visible` must be false once the chat is left: fetching a thread marks it read. */
export function useThread(id: string, visible: boolean) {
  const side = useMessagingSide();
  const queryClient = useQueryClient();
  const query = $api.useQuery(
    "get",
    threadPath(side),
    { params: { path: { conversation: id } } },
    { select: (res) => res.data, enabled: visible, meta: { reportErrors: true } },
  );
  // Reading a thread clears its unread count on the server.
  const count = query.data?.messages.length;
  useEffect(() => {
    if (count !== undefined) void queryClient.invalidateQueries({ queryKey: listKey(side) });
  }, [count, side, queryClient]);
  return query;
}

export function useOpenConversation() {
  const side = useMessagingSide();
  const queryClient = useQueryClient();
  return $api.useMutation("post", listPath(side), {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listKey(side) }),
  });
}

export function useSendMessage(id: string) {
  const side = useMessagingSide();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ body, files }: { body: string; files: PickedFile[] }) => {
      const form = new FormData();
      form.append("body", body);
      files.forEach((f) => form.append("files[]", filePart(f)));
      await client.POST(threadPath(side), {
        params: { path: { conversation: id } },
        body: form as never,
        bodySerializer: (b) => b as never,
      });
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: threadOptions(side, id).queryKey }),
        queryClient.invalidateQueries({ queryKey: listKey(side) }),
      ]),
  });
}

export function useDownloadAttachment(conversation: string) {
  const side = useMessagingSide();
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { data } = await client.GET(`${threadPath(side)}/attachments/{attachment}` as "/messages/{conversation}/attachments/{attachment}", {
        params: { path: { conversation, attachment: id } },
        parseAs: "arrayBuffer",
      });
      await saveAndShare(data as unknown as ArrayBuffer, name);
    },
  });
}
