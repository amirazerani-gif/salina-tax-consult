/** Says in plain words where the job stands and what to do now; holds "Start" / "Resume". */
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { useJobActions, type ProviderJob } from "@/hooks/resources/prod/Provider.r";
import { useTheme } from "@/theme";
import React from "react";

function message(job: ProviderJob, next?: string): [string, string] {
  switch (job.status) {
    case "assigned":
      return ["Start this job", "Mark it as in progress, then follow the steps below."];
    case "awaiting_documents":
      return ["Waiting for the customer", "You asked for documents. Resume the job once you have what you need."];
    case "revision_requested":
      return ["The customer asked for changes", "Read their note under Messages, then send the work again."];
    case "submitted":
      return ["Sent for review", "Nothing to do until the customer answers."];
    case "completed":
      return ["Job completed", "The customer approved your work."];
    case "cancelled":
      return ["Job cancelled", "No further work is needed."];
    default:
      return ["Next step", next ?? "Check the steps below."];
  }
}

export function StatusCard({ job, next }: { job: ProviderJob; next?: string }) {
  const { theme, spacing } = useTheme();
  const { start } = useJobActions(job.id);
  const [title, body] = message(job, next);
  return (
    <Card padding={spacing.md} bg={`${theme.primary}14`} style={{ gap: spacing.sm }}>
      <Text semibold size="lg">{title}</Text>
      <Text size="sm">{body}</Text>
      {job.can.start ? (
        <Button
          title={job.status === "assigned" ? "Start the job" : "Resume the job"}
          loading={start.isPending}
          onPress={() => start.mutate({ params: { path: { job: job.id } } }, { onSuccess: () => toast.success("Job marked as in progress") })}
        />
      ) : null}
    </Card>
  );
}
