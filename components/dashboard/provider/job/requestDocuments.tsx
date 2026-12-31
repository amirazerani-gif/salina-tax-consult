import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import { useJobActions, type ProviderJob } from "@/hooks/resources/prod/Provider.r";
import React, { useState } from "react";

export function RequestDocuments({ job }: { job: ProviderJob }) {
  const { requestDocuments } = useJobActions(job.id);
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState("");
  if (!job.can.request_documents) return null;
  if (!asking) {
    return <Button title="Something missing? Ask the customer" variant="outline" onPress={() => setAsking(true)} />;
  }
  return (
    <>
      <TextArea label="Which documents or information are missing?" value={message} onChangeText={setMessage} />
      <Text size="xs" dim>The customer sees this as a message from the platform team, without your name.</Text>
      <Button
        title="Send request"
        disabled={!message.trim()}
        loading={requestDocuments.isPending}
        onPress={() =>
          requestDocuments.mutate(
            { params: { path: { job: job.id } }, body: { message: message.trim() } },
            { onSuccess: () => { setAsking(false); setMessage(""); toast.success("Request sent"); } },
          )
        }
      />
      <Button title="Cancel" variant="ghost" onPress={() => setAsking(false)} />
    </>
  );
}
