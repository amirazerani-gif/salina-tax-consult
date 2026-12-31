import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { useJobActions, type ProviderJob } from "@/hooks/resources/prod/Provider.r";
import { formatDateTime } from "@/lib/format";
import { useTheme } from "@/theme";
import React, { useState } from "react";

export function MessagesSection({ job }: { job: ProviderJob }) {
  const { theme, spacing } = useTheme();
  const { message } = useJobActions(job.id);
  const [to, setTo] = useState<"customer" | "staff">("customer");
  const [kind, setKind] = useState<"message" | "clarification">("message");
  const [body, setBody] = useState("");

  return (
    <SectionCard title="Messages">
      {job.messages.length ? null : <Text size="sm" dim>No messages yet.</Text>}
      {job.messages.map((m) => (
        <Card key={m.id} padding={spacing.sm} bg={m.mine ? theme.surfaceSecondary : undefined}>
          <Text size="xs" dim>
            {[m.author, formatDateTime(m.at), m.kind === "message" ? null : m.kind_label, m.internal ? "Internal" : null].filter(Boolean).join(" · ")}
          </Text>
          <Text size="sm">{m.body}</Text>
        </Card>
      ))}
      {job.can.message ? (
        <>
          <Select label="Send to" value={to} onChange={(v) => setTo(v === "staff" ? "staff" : "customer")} options={[{ value: "customer", label: "The customer" }, { value: "staff", label: "The platform team (internal)" }]} />
          <Select label="Type" value={kind} onChange={(v) => setKind(v === "clarification" ? "clarification" : "message")} options={[{ value: "message", label: "Message" }, { value: "clarification", label: "Clarification" }]} />
          <TextArea label="Message" value={body} onChangeText={setBody} />
          <Text size="xs" dim>The customer sees your messages as coming from the platform team. Do not include your name, company or contact details.</Text>
          <Button
            title="Send"
            disabled={!body.trim()}
            loading={message.isPending}
            onPress={() => message.mutate({ params: { path: { job: job.id } }, body: { body: body.trim(), to, kind } }, { onSuccess: () => setBody("") })}
          />
        </>
      ) : null}
    </SectionCard>
  );
}
