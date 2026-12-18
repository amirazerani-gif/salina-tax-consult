/**
 * components/dashboard/owner/dataExport/exportRequest.tsx
 * The card that explains the export (a ZIP of JSON Lines files with a
 * manifest, prepared in the background and kept for `keepDays`) and holds
 * the "Prepare export" button. The button is off while an export is already
 * being prepared or when the backend says the user cannot request one
 * (`can_request`).
 */
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { useRequestDataExport } from "@/hooks/resources/prod/owner/DataExports.r";
import { useTheme } from "@/theme";
import React from "react";

export function ExportRequest({
  keepDays,
  canRequest,
  preparing,
}: {
  keepDays: number;
  canRequest: boolean;
  preparing: boolean;
}) {
  const { spacing } = useTheme();
  const request = useRequestDataExport();
  return (
    <Card padding={spacing.lg} style={{ gap: spacing.md }}>
      <Text size="sm">
        The export is a ZIP of JSON Lines files (one record per line) with a
        manifest.json. It is prepared in the background; we notify you when it
        is ready. Files are deleted after {keepDays} days. Passwords and
        security secrets are never included.
      </Text>
      <Button
        title="Prepare export"
        fullWidth={false}
        disabled={!canRequest || preparing}
        loading={request.isPending}
        onPress={() =>
          request.mutate(undefined, {
            onSuccess: (res) => toast.success("Preparing your export", res.message),
          })
        }
      />
      {preparing ? (
        <Text size="sm" dim>
          An export is being prepared.
        </Text>
      ) : null}
    </Card>
  );
}
