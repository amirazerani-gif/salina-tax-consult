/**
 * Shared by both workflows: the customer's documents, your files with upload,
 * and "Submit for the customer's review". `blocked` says why submit can't run yet.
 */
import type { PickedFile } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import { useDownloadJobFile, useJobActions, useUploadJobFile, type ProviderJob } from "@/hooks/resources/prod/Provider.r";
import { formatBytes, formatDate } from "@/lib/format";
import { useTheme } from "@/theme";
import * as DocumentPicker from "expo-document-picker";
import React, { useState } from "react";
import { View } from "react-native";

function FileRow({ name, meta, children }: { name: string; meta: string; children: React.ReactNode }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <Text size="sm" semibold>{name}</Text>
      <Text size="xs" dim>{meta}</Text>
      <View style={{ flexDirection: "row", gap: spacing.sm }}>{children}</View>
    </View>
  );
}

export function CustomerFiles({ job }: { job: ProviderJob }) {
  const { spacing } = useTheme();
  const download = useDownloadJobFile(job.id);
  return (
    <View style={{ gap: spacing.sm }}>
      <Text semibold>Customer documents</Text>
      {job.customer_files.length ? null : <Text size="sm" dim>The customer has not uploaded anything yet.</Text>}
      {job.customer_files.map((f) => (
        <FileRow key={f.id} name={f.name} meta={[f.category, formatBytes(f.size), formatDate(f.at), f.note].filter(Boolean).join(" · ")}>
          <Button title="Download" size="sm" variant="outline" fullWidth={false} onPress={() => download.mutate({ file: f.id, name: f.name })} />
        </FileRow>
      ))}
    </View>
  );
}

export function MyFiles({ job, blocked }: { job: ProviderJob; blocked?: string | null }) {
  const { theme, spacing } = useTheme();
  const upload = useUploadJobFile(job.id);
  const download = useDownloadJobFile(job.id);
  const { removeFile, submit } = useJobActions(job.id);
  const categories = Object.entries(job.categories).map(([value, label]) => ({ value, label }));
  const [category, setCategory] = useState(categories[0]?.value ?? "deliverable");
  const [file, setFile] = useState<PickedFile | null>(null);
  const [summary, setSummary] = useState("");

  async function pick() {
    const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (res.canceled) return;
    const a = res.assets[0];
    setFile({ uri: a.uri, name: a.name, mimeType: a.mimeType });
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <Text semibold>Your files for the customer</Text>
      {job.my_files.length ? null : <Text size="sm" dim>No files yet.</Text>}
      {job.my_files.map((f) => (
        <FileRow key={f.id} name={f.name} meta={`${f.category} · ${formatBytes(f.size)} · round ${f.revision}`}>
          <Button title="Download" size="sm" variant="outline" fullWidth={false} onPress={() => download.mutate({ file: f.id, name: f.name })} />
          {f.removable && job.can.work ? (
            <Button title="Remove" size="sm" variant="ghost" fullWidth={false} labelColor={theme.error} onPress={() => removeFile.mutate({ params: { path: { job: job.id, file: f.id } } })} />
          ) : null}
        </FileRow>
      ))}
      <Text size="xs" dim>The customer sees files under neutral names, never your file name or your name.</Text>
      {job.can.work ? (
        <View style={{ gap: spacing.sm }}>
          <Select label="This file is" value={category} options={categories} onChange={(v) => v && setCategory(v)} />
          <Button title={file?.name ?? "Choose file"} leftIcon="document-attach-outline" variant="outline" onPress={pick} />
          <Text size="xs" dim>Up to {job.upload.max_mb} MB.</Text>
          <Button
            title="Upload"
            disabled={!file}
            loading={upload.isPending}
            onPress={() => file && upload.mutate({ category, file }, { onSuccess: () => { setFile(null); toast.success("File uploaded"); } })}
          />
          <Text semibold>Send for review</Text>
          {blocked ? <Text size="sm" style={{ color: theme.warning }}>{blocked}</Text> : null}
          <TextArea label="Summary for the customer" placeholder="What you did, and anything the customer should check" value={summary} onChangeText={setSummary} />
          <Button
            title="Submit job"
            disabled={!!blocked || !summary.trim()}
            loading={submit.isPending}
            onPress={() =>
              submit.mutate(
                { params: { path: { job: job.id } }, body: { summary: summary.trim() } },
                { onSuccess: () => toast.success("Job submitted") },
              )
            }
          />
        </View>
      ) : null}
    </View>
  );
}
