/**
 * components/dashboard/shared/serviceRequest/deliverablesSection.tsx
 * "Deliverables": the files the team delivered (tap to download, marked Final
 * when approved). With `can.review` the customer can approve the work or ask
 * for a revision with comments.
 */
import { ActionRow } from "@/components/dashboard/shared/actionRow";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import {
  useApproveRequest,
  useDownloadServiceFile,
  useRequestRevision,
  type ServiceRequest,
} from "@/hooks/resources/prod/Services.r";
import { formatDate } from "@/lib/format";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export function DeliverablesSection({ request }: { request: ServiceRequest }) {
  const { spacing } = useTheme();
  const download = useDownloadServiceFile();
  const approve = useApproveRequest();
  const revision = useRequestRevision();
  const [asking, setAsking] = useState(false);
  const [comments, setComments] = useState("");
  const path = { params: { path: { serviceRequest: request.id } } };

  if (request.deliverables.length === 0) return null;

  return (
    <SectionCard title="Deliverables" description={request.revision_count > 0 ? `${request.revision_count} revision(s) so far` : undefined}>
      {request.deliverables.map((d) => (
        <ActionRow
          key={d.id}
          icon="document-text-outline"
          title={d.name}
          subtitle={`Revision ${d.revision} · ${formatDate(d.at)}`}
          badge={d.final ? <Badge label="Final" tone="success" /> : null}
          loading={download.isPending && download.variables?.file === d.id}
          onPress={() => download.mutate({ id: request.id, file: d.id, name: d.name })}
        />
      ))}
      {request.can.review ? (
        asking ? (
          <View style={{ gap: spacing.md }}>
            <TextArea label="What should change?" value={comments} onChangeText={setComments} />
            <Button
              title="Send revision request"
              disabled={!comments.trim()}
              loading={revision.isPending}
              onPress={() =>
                revision.mutate(
                  { ...path, body: { comments } },
                  {
                    onSuccess: (res) => {
                      toast.success(res.message ?? "Revision requested");
                      setAsking(false);
                      setComments("");
                    },
                  },
                )
              }
            />
            <Button title="Back" variant="outline" onPress={() => setAsking(false)} />
          </View>
        ) : (
          <View style={{ gap: spacing.sm }}>
            <Button
              title="Approve"
              loading={approve.isPending}
              onPress={() =>
                approve.mutate(path, {
                  onSuccess: (res) => toast.success(res.message ?? "Approved"),
                })
              }
            />
            <Button title="Request a revision" variant="outline" onPress={() => setAsking(true)} />
          </View>
        )
      ) : null}
    </SectionCard>
  );
}
