/**
 * components/dashboard/shared/serviceRequest/messagesSection.tsx
 * "Messages" with the team: the conversation (yours on the right,
 * the team's on the left, with author, time and kind) and, when
 * `can.message`, a box to write a new one.
 */
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import {
  useSendServiceMessage,
  type ServiceRequest,
} from "@/hooks/resources/prod/Services.r";
import { formatDateTime } from "@/lib/format";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export function MessagesSection({ request }: { request: ServiceRequest }) {
  const { theme, spacing } = useTheme();
  const send = useSendServiceMessage();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string>();

  return (
    <SectionCard title={`Messages with ${request.team}`}>
      {request.messages.length === 0 ? (
        <Text size="sm" dim>
          No messages yet. Questions and document requests appear here.
        </Text>
      ) : (
        request.messages.map((m) => (
          <Card
            key={m.id}
            padding={spacing.sm}
            bg={m.mine ? `${theme.primary}14` : undefined}
            style={{ gap: 2, maxWidth: "85%", alignSelf: m.mine ? "flex-end" : "flex-start" }}
          >
            <Text size="xs" dim>
              <Text size="xs" semibold>
                {m.author}
              </Text>{" "}
              · {formatDateTime(m.at)}
              {m.kind !== "message" ? ` · ${m.kind_label}` : ""}
            </Text>
            <Text size="sm">{m.body}</Text>
          </Card>
        ))
      )}
      {request.can.message ? (
        <View style={{ gap: spacing.md }}>
          <TextArea label="Write a message" value={body} onChangeText={setBody} error={error} />
          <Button
            title="Send"
            disabled={!body.trim()}
            loading={send.isPending}
            onPress={() => {
              setError(undefined);
              send.mutate(
                { params: { path: { serviceRequest: request.id } }, body: { body } },
                {
                  onSuccess: () => setBody(""),
                  onError: (e) => setError((e as { message?: string }).message ?? "Could not send"),
                },
              );
            }}
          />
        </View>
      ) : null}
    </SectionCard>
  );
}
