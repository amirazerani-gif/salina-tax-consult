/**
 * components/dashboard/shared/vat/accessBanner.tsx
 * The yellow notice on the VAT screen when the organization has not got the
 * VAT Calculation Software service yet. Someone who may order it (`canOrder`)
 * gets a button to the Services screen; everyone else is told who to ask.
 * Calculations already made stay available below it.
 */
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { dashboardPath } from "@/lib/dashboardPath";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";

export function AccessBanner({ canOrder }: { canOrder: boolean }) {
  const { theme, spacing } = useTheme();
  return (
    <Card
      padding={spacing.md}
      bg={`${theme.warning}1F`}
      style={{ gap: spacing.sm }}
    >
      <Text semibold>Your organization does not have VAT calculation yet.</Text>
      <Text size="sm">
        {canOrder
          ? "Get the VAT Calculation Software service to upload files and calculate VAT yourself, or ask our VAT team to do it for you. Calculations you already made stay available below."
          : "Ask an owner or accountant of your organization to get the VAT Calculation Software service. Calculations already made stay available below."}
      </Text>
      {canOrder ? (
        <Button
          title="See VAT services"
          fullWidth={false}
          onPress={() => router.push(dashboardPath("services"))}
        />
      ) : null}
    </Card>
  );
}
