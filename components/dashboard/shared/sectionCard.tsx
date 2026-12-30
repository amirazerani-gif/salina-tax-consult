/**
 * components/dashboard/shared/sectionCard.tsx
 * A titled card for the detail screens (VAT calculation, service request):
 * a bold title, an optional description, the content and an optional action
 * in the title row. Also InfoRow, a label with its value on one line.
 *
 *   <SectionCard title="Upload a file" description="…" action={<Button … />}>…</SectionCard>
 *   <InfoRow label="Price" value="AED 750.00" />
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function SectionCard({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const { spacing } = useTheme();
  return (
    <Card padding={spacing.md} style={{ gap: spacing.sm }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.sm,
        }}
      >
        <Text semibold style={{ flex: 1 }}>
          {title}
        </Text>
        {action}
      </View>
      {description ? (
        <Text size="sm" dim>
          {description}
        </Text>
      ) : null}
      {children}
    </Card>
  );
}

export function InfoRow({
  label,
  value,
  bold,
}: {
  label: string;
  value?: React.ReactNode;
  bold?: boolean;
}) {
  const { spacing } = useTheme();
  if (value === null || value === undefined || value === "") return null;
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
      <Text size="sm" dim>
        {label}
      </Text>
      <Text size="sm" semibold={bold} style={{ flex: 1, textAlign: "right" }}>
        {value}
      </Text>
    </View>
  );
}
