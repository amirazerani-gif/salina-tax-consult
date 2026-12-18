/**
 * hooks/resources/prod/owner/DataExports.r.ts
 * Exporting everything the organization holds: the list of exports, asking
 * for a new one and downloading a finished one.
 *
 *   useDataExports()          { items, keepDays, canRequest }; it re-checks
 *                             every 5 seconds while an export is being prepared
 *   useRequestDataExport()    mutate()  → queues a new export (201)
 *   useDownloadDataExport()   mutate({ id, fileName }) → saves the ZIP and opens the share sheet
 *
 * An export is a ZIP of JSON Lines files with a manifest.json, prepared in
 * the background and kept for `keep_days`. `status` is a plain string in the
 * spec, so "being prepared" is read from `downloadable`, `error` and a
 * keyword match on the status (see `isPreparing`).
 */
import { client } from "@/api/client";
import { $api } from "@/api/query";
import type { ResData } from "@/api/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

export type DataExport = ResData<"/data-exports">[number];

/** True while the backend is still working on the export. */
export const isPreparing = (e: Pick<DataExport, "status" | "downloadable" | "error">) =>
  !e.downloadable && !e.error && /queue|pend|process|prepar|running/i.test(e.status);

const listKey = () => $api.queryOptions("get", "/data-exports").queryKey;

export const useDataExports = () =>
  $api.useQuery("get", "/data-exports", undefined, {
    select: (res) => ({
      items: res.data,
      keepDays: res.meta.keep_days,
      canRequest: res.meta.can_request,
    }),
    // Poll the raw response while something is queued, so a finished export appears by itself.
    refetchInterval: (query) =>
      query.state.data?.data.some(isPreparing) ? 5000 : false,
    meta: { reportErrors: true },
  });

export function useRequestDataExport() {
  const queryClient = useQueryClient();
  return $api.useMutation("post", "/data-exports", {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listKey() }),
  });
}

/**
 * Downloads the ZIP (the endpoint answers application/octet-stream, which
 * the client reads as bytes), writes it to the cache folder and opens the
 * share sheet (save to Files, send…).
 */
export function useDownloadDataExport() {
  return useMutation({
    mutationFn: async ({ id, fileName }: { id: string; fileName: string }) => {
      const { data } = await client.GET("/data-exports/{export}/download", {
        params: { path: { export: id } },
        parseAs: "arrayBuffer",
      });
      const file = new File(Paths.cache, fileName);
      if (file.exists) file.delete();
      file.create();
      file.write(new Uint8Array(data as ArrayBuffer));
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
          mimeType: "application/zip",
          UTI: "public.zip-archive",
          dialogTitle: fileName,
        });
      }
    },
  });
}
