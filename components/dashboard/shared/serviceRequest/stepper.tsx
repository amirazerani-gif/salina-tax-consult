/**
 * components/dashboard/shared/serviceRequest/stepper.tsx
 * The progress steps the API sends (`steps`), top to bottom: finished ones
 * ticked, the current one lit (not ticked), upcoming ones dimmed. Nothing for a request without steps.
 */
import { Icon } from "@/components/ui/icon";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { ServiceRequest } from "@/hooks/resources/prod/Services.r";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function Stepper({
  steps,
  completed,
}: {
  steps: ServiceRequest["steps"];
  /** A completed request has nothing left in progress: every step reached is ticked. */
  completed: boolean;
}) {
  const { theme, spacing } = useTheme();
  if (!steps) return null;
  return (
    <Card padding={spacing.md} style={{ gap: spacing.sm }}>
      {steps.map((s) => {
        const upcoming = s.state === "upcoming";
        const current = s.state === "current" && !completed;
        return (
          <View key={s.key} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <Icon
              name={
                upcoming ? "ellipse-outline" : current ? "radio-button-on" : "checkmark-circle-outline"
              }
              size={20}
              color={upcoming ? theme.textTertiary : theme.primary}
            />
            <Text size="sm" semibold={current} dim={upcoming}>
              {s.label}
            </Text>
          </View>
        );
      })}
    </Card>
  );
}
