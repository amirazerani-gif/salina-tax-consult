/**
 * components/dashboard/shared/invoiceDetails/labelValue.tsx
 * A small label over its value: the unit of every details grid (issue date,
 * currency, TRN…). An empty value shows an em dash.
 *
 *   <LabelValue label="Due date" value={formatDate(invoice.due_date)} />
 */
import { Text } from "@/components/ui/text";
import React from "react";
import { View } from "react-native";

export function LabelValue({
  label,
  value,
  align = "left",
}: {
  label: string;
  value?: string | null;
  align?: "left" | "right";
}) {
  return (
    <View style={{ gap: 2, alignItems: align === "right" ? "flex-end" : "flex-start" }}>
      <Text size="xs" dim>
        {label}
      </Text>
      <Text size="sm">{value || "—"}</Text>
    </View>
  );
}
