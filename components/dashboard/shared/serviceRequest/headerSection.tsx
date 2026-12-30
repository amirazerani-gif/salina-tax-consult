/**
 * components/dashboard/shared/serviceRequest/headerSection.tsx
 * The top of a request, as on the web: service, reference, who handles it,
 * the status with the expected date, and why it was cancelled.
 */
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import type { ServiceRequest } from "@/hooks/resources/prod/Services.r";
import { formatDate } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";
import { requestTone } from "../services/requestTone";

export function HeaderSection({ request }: { request: ServiceRequest }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <Text family="heading" size="xxl" accessibilityRole="header">
        {request.service}
        {request.package ? ` · ${request.package}` : ""}
      </Text>
      <Text size="sm" dim>
        {request.reference}
      </Text>
      <Text size="sm" dim>
        Handled by <Text size="sm" semibold>{request.team}</Text>
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.sm }}>
        <Badge label={request.status_label} tone={requestTone(request)} />
        {request.due_date && request.status !== "cancelled" && request.status !== "completed" ? (
          <Text size="sm" dim>
            Expected by {formatDate(request.due_date)}
          </Text>
        ) : null}
      </View>
      {request.cancel_reason ? (
        <Text size="sm" dim>
          Cancelled: {request.cancel_reason}
        </Text>
      ) : null}
    </View>
  );
}
