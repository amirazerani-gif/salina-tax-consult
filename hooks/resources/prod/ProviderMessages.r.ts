/**
 * Chat with the provider's customers. There is no push: the conversation list
 * (with unread counts) is polled while the app is in the foreground, and a
 * thread is fetched again only when its `last_message_at` changes.
 * (lib/queryClient.ts pauses polling in the background.)
 */
import { client, filePart, type PickedFile } from "@/api/client";
import { $api } from "@/api/query";
import type { ResData } from "@/api/types";
import { saveAndShare } from "@/lib/saveFile";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

const POLL_MS = 10_000;

export type Thread = ResData<"/provider/messages/{conversation}">;

const listKey = () => $api.queryOptions("get", "/provider/messages").queryKey;
const threadOptions = (id: string) =>
  $api.queryOptions(
    "get",
    "/provider/messages/{conversation}",
    { params: { path: { conversation: id } } },
    { select: (res) => res.data, meta: { reportErrors: true } },
  );

export const useConversations = (q?: string, enabled = true) =>
  $api.useQuery(
    "get",
    "/provider/messages",
    q ? { params: { query: { q } } } : undefined,
    { enabled },
  );

export function useUnreadMessages(enabled: boolean) {
  const { data } = useConversations(undefined, enabled);
  return data?.data.reduce((sum, c) => sum + c.unread, 0) ?? 0;
}

/** Mounted once by the provider navigator: polls, and refreshes changed threads. */
export function useMessagePolling() {
  const queryClient = useQueryClient();
  const { data } = $api.useQuery("get", "/provider/messages", undefined, {
    refetchInterval: POLL_MS,
  });
  const seen = useRef(new Map<string, string>());
  useEffect(() => {
    for (const c of data?.data ?? []) {
      if (seen.current.get(c.id) !== c.last_message_at) {
        void queryClient.invalidateQueries({ queryKey: threadOptions(c.id).queryKey });
        seen.current.set(c.id, c.last_message_at);
      }
    }
  }, [data, queryClient]);
}

/** `visible` must be false once the chat is left: fetching a thread marks it read. */
export function useThread(id: string, visible: boolean) {
  const queryClient = useQueryClient();
  const query = $api.useQuery(
    "get",
    "/provider/messages/{conversation}",
    { params: { path: { conversation: id } } },
    { select: (res) => res.data, enabled: visible, meta: { reportErrors: true } },
  );
  // Reading a thread clears its unread count on the server.
  const count = query.data?.messages.length;
  useEffect(() => {
    if (count !== undefined) void queryClient.invalidateQueries({ queryKey: listKey() });
  }, [count, queryClient]);
  return query;
}

export function useOpenConversation() {
  const queryClient = useQueryClient();
  return $api.useMutation("post", "/provider/messages", {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listKey() }),
  });
}

export function useSendMessage(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ body, files }: { body: string; files: PickedFile[] }) => {
      const form = new FormData();
      form.append("body", body);
      files.forEach((f) => form.append("files[]", filePart(f)));
      await client.POST("/provider/messages/{conversation}", {
        params: { path: { conversation: id } },
        body: form as never,
        bodySerializer: (b) => b as never,
      });
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: threadOptions(id).queryKey }),
        queryClient.invalidateQueries({ queryKey: listKey() }),
      ]),
  });
}

export function useDownloadAttachment(conversation: string) {
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { data } = await client.GET("/provider/messages/{conversation}/attachments/{attachment}", {
        params: { path: { conversation, attachment: id } },
        parseAs: "arrayBuffer",
      });
      await saveAndShare(data as unknown as ArrayBuffer, name);
    },
  });
}
