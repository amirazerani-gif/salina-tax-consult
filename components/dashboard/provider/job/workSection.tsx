/**
 * "Work on this job", shared by both workflows: a checklist (e-invoicing),
 * start, the VAT calculation (VAT jobs) and asking the customer for
 * documents. Buttons follow the job's `can` flags.
 */
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import { useJobActions, type ProviderJob } from "@/hooks/resources/prod/Provider.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export type Step = { label: string; done: boolean };

export function WorkSection({ job, steps = [], children }: { job: ProviderJob; steps?: Step[]; children?: React.ReactNode }) {
  const { theme, spacing } = useTheme();
  const { start, requestDocuments } = useJobActions(job.id);
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState("");
  const path = { params: { path: { job: job.id } } };
  if (!job.can.work && !job.can.start && !job.can.request_documents) return null;

  return (
    <SectionCard title="Work on this job">
      {steps.map((s, i) => (
        <View key={s.label} style={{ flexDirection: "row", gap: spacing.sm }}>
          <Icon name={s.done ? "checkmark-circle-outline" : "ellipse-outline"} size={18} color={s.done ? theme.success : theme.textSecondary} />
          <Text size="sm" dim={s.done} style={{ flex: 1 }}>{i + 1}. {s.label}</Text>
        </View>
      ))}
      {job.can.start ? (
        <Button
          title="Mark as in progress"
          loading={start.isPending}
          onPress={() => start.mutate(path, { onSuccess: () => toast.success("Job marked as in progress") })}
        />
      ) : null}
      {children}
      {job.can.request_documents ? (
        <Button title="Ask the customer for documents" variant="outline" onPress={() => setAsking((a) => !a)} />
      ) : null}
      {asking && job.can.request_documents ? (
        <>
          <TextArea label="Which documents or information are missing?" value={message} onChangeText={setMessage} />
          <Text size="xs" dim>The customer sees this as a message from the platform team, without your name.</Text>
          <Button
            title="Send request"
            disabled={!message.trim()}
            loading={requestDocuments.isPending}
            onPress={() =>
              requestDocuments.mutate(
                { ...path, body: { message: message.trim() } },
                {
                  onSuccess: () => {
                    setAsking(false);
                    setMessage("");
                    toast.success("Request sent");
                  },
                },
              )
            }
          />
        </>
      ) : null}
    </SectionCard>
  );
}
