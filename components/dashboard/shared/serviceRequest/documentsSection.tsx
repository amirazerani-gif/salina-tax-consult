/**
 * components/dashboard/shared/serviceRequest/documentsSection.tsx
 * "Your documents", as on the web: what to send (`required_documents`), the
 * files already sent and, when `can.upload`, the upload form. Hidden until
 * there is something to show (nothing is asked for before payment).
 */
import { ActionRow } from "@/components/dashboard/shared/actionRow";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useDownloadServiceFile,
  useUploadServiceFiles,
  type ServiceRequest,
} from "@/hooks/resources/prod/Services.r";
import type { PickedFile } from "@/api/client";
import { formatBytes, formatDate } from "@/lib/format";
import { useTheme } from "@/theme";
import * as DocumentPicker from "expo-document-picker";
import React, { useState } from "react";
import { View } from "react-native";

type Meta = {
  categories: Record<string, string>;
  upload: { max_mb: number; extensions: string[]; max_files: number };
};

export function DocumentsSection({ request, meta }: { request: ServiceRequest; meta: Meta }) {
  const { theme, spacing } = useTheme();
  const upload = useUploadServiceFiles();
  const download = useDownloadServiceFile();
  const [category, setCategory] = useState<string | null>(
    request.quote ? "legal_document" : "sales_invoices",
  );
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();

  async function pick() {
    const res = await DocumentPicker.getDocumentAsync({
      multiple: true,
      copyToCacheDirectory: true,
    });
    if (res.canceled) return;
    setFiles(
      res.assets
        .slice(0, meta.upload.max_files)
        .map((a) => ({ uri: a.uri, name: a.name, mimeType: a.mimeType })),
    );
  }

  if (!request.can.upload && request.documents.length === 0) return null;

  return (
    <SectionCard title="Your documents">
      {request.required_documents.map((d) => (
        <Text key={d} size="sm" dim>
          • {d}
        </Text>
      ))}
      {request.documents.map((d) => (
        <ActionRow
          key={d.id}
          icon="document-text-outline"
          title={d.name}
          subtitle={`${meta.categories[d.category as keyof typeof meta.categories] ?? d.category} · ${formatBytes(d.size)} · ${formatDate(d.at)} · ${d.by}`}
          note={d.note}
          loading={download.isPending && download.variables?.file === d.id}
          onPress={() => download.mutate({ id: request.id, file: d.id, name: d.name })}
        />
      ))}

      {request.can.upload ? (
        <View style={{ gap: spacing.md, paddingTop: spacing.sm }}>
          <Select
            label="These files are"
            value={category}
            onChange={setCategory}
            options={Object.entries(meta.categories).map(([value, label]) => ({ value, label }))}
          />
          <Input label="Note (optional)" value={note} onChangeText={setNote} />
          <Button
            title={
              files.length > 0
                ? `${files.length} file${files.length > 1 ? "s" : ""} chosen`
                : "Choose files"
            }
            variant="outline"
            leftIcon="document-attach-outline"
            onPress={pick}
          />
          <Text size="xs" dim>
            Up to {meta.upload.max_files} files at a time, {meta.upload.max_mb} MB each:{" "}
            {meta.upload.extensions.join(", ")}.
          </Text>
          {error ? (
            <Text size="sm" style={{ color: theme.error }}>
              {error}
            </Text>
          ) : null}
          <Button
            title="Upload"
            disabled={!category || files.length === 0}
            loading={upload.isPending}
            onPress={() => {
              setError(undefined);
              upload.mutate(
                { id: request.id, category: category ?? "", note: note || undefined, files },
                {
                  onSuccess: () => {
                    setFiles([]);
                    setNote("");
                    toast.success("Documents uploaded");
                  },
                  onError: (e) => setError((e as { message?: string }).message ?? "Upload failed"),
                },
              );
            }}
          />
        </View>
      ) : null}
    </SectionCard>
  );
}
