/** Shown where an action needs a customer and there is none yet. */
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { dashboardPath } from "@/lib/dashboardPath";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";

export function NoCustomersNotice() {
  const { theme, spacing } = useTheme();
  return (
    <Card padding={spacing.md} bg={`${theme.warning}1F`} style={{ gap: spacing.sm }}>
      <Text size="sm">You don't have any customers yet. They appear once they accept your invitation.</Text>
      <Button title="Invite a customer" size="sm" variant="outline" onPress={() => router.push(dashboardPath("customers"))} />
    </Card>
  );
}
