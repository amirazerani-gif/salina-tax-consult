/**
 * lib/saveFile.ts
 * Saves downloaded bytes to the cache folder and opens the share sheet
 * (save to Files, send…). Used by every download in the app that is not shown
 * on screen: VAT templates and reports, service documents.
 *
 *   await saveAndShare(bytes, "VAT workbook.xlsx", XLSX)
 *
 * The bytes come from `client.GET(…, { parseAs: "arrayBuffer" })`.
 */
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

export const XLSX =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
export const CSV = "text/csv";

/** Keeps letters, digits, spaces and . _ - so the name is safe on every system. */
const safeName = (name: string) =>
  name.replace(/[^\p{L}\p{N} ._-]+/gu, " ").replace(/\s+/g, " ").trim() || "file";

export async function saveAndShare(
  bytes: ArrayBuffer,
  fileName: string,
  mimeType?: string,
) {
  const name = safeName(fileName);
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(new Uint8Array(bytes));
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: name });
  }
}
