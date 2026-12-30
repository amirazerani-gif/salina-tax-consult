/**
 * components/dashboard/shared/serviceRequest/documentsAlert.tsx
 * The amber notice the web shows while the team waits for documents.
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { ServiceRequest } from "@/hooks/resources/prod/Services.r";
import { useTheme } from "@/theme";
import React from "react";

export function DocumentsAlert({ request }: { request: ServiceRequest }) {
  const { theme, spacing } = useTheme();
  if (request.status !== "awaiting_documents") return null;
  return (
    <Card padding={spacing.md} bg={`${theme.warning}1F`} style={{ gap: spacing.xs }}>
      <Text size="sm" semibold>
        We need documents or information from you
      </Text>
      <Text size="sm">See the latest message below, then upload the documents or reply.</Text>
    </Card>
  );
}
