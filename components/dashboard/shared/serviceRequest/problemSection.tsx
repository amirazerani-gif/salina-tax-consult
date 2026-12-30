/**
 * components/dashboard/shared/serviceRequest/problemSection.tsx
 * "Report a problem with this request" (opens a dispute for the team to resolve, `can.dispute`)
 * and "Cancel this request" (`can.cancel`; also cancels an unpaid order).
 * Each asks for a reason first.
 */
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import {
  useCancelRequest,
  useDisputeRequest,
  type ServiceRequest,
} from "@/hooks/resources/prod/Services.r";
import { CONTROL_BORDER, useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export function ProblemSection({ request }: { request: ServiceRequest }) {
  const { theme, spacing } = useTheme();
  const dispute = useDisputeRequest();
  const cancel = useCancelRequest();
  const [mode, setMode] = useState<"dispute" | "cancel" | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const path = { params: { path: { serviceRequest: request.id } } };

  const problem = request.dispute;
  if (!request.can.dispute && !request.can.cancel && !problem) return null;

  function done(message?: string) {
    toast.success(message ?? "Done");
    setMode(null);
    setReason("");
  }
  const fail = (e: unknown) => setError((e as { message?: string }).message ?? "Could not send");

  return (
    <SectionCard title="Something wrong?">
      {problem ? (
        <Text size="sm" dim>
          {problem.resolved_at ? "Problem resolved" : "Problem reported"}: {problem.resolution ?? problem.reason}
        </Text>
      ) : null}
      {mode === null ? (
        <View style={{ gap: spacing.sm }}>
          {request.can.dispute ? (
            <Button
              title="Report a problem"
              leftIcon="alert-circle-outline"
              variant="outline"
              onPress={() => setMode("dispute")}
            />
          ) : null}
          {request.can.cancel ? (
            <Button
              title="Cancel this request"
              leftIcon="close-circle-outline"
              variant="ghost"
              labelColor={theme.error}
              style={{ borderWidth: CONTROL_BORDER, borderColor: theme.error }}
              onPress={() => setMode("cancel")}
            />
          ) : null}
        </View>
      ) : (
        <View style={{ gap: spacing.md }}>
          <TextArea
            label={mode === "dispute" ? "What went wrong?" : "Reason for cancelling"}
            value={reason}
            onChangeText={setReason}
            error={error}
          />
          <Button
            title={mode === "dispute" ? "Report problem" : "Cancel request"}
            disabled={!reason.trim()}
            loading={dispute.isPending || cancel.isPending}
            onPress={() => {
              setError(undefined);
              if (mode === "dispute")
                dispute.mutate({ ...path, body: { reason } }, { onSuccess: (r) => done(r.message), onError: fail });
              else cancel.mutate({ ...path, body: { reason } }, { onSuccess: (r) => done(r.message), onError: fail });
            }}
          />
          <Button title="Back" variant="outline" onPress={() => setMode(null)} />
        </View>
      )}
    </SectionCard>
  );
}
