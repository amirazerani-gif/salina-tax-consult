/**
 * components/dashboard/shared/invoices/invoicesHeader.tsx
 * The top of the invoices screen: the title, a one-line description and the
 * "New invoice" button (shown when the list response says `can_create`).
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import { Can } from "@/components/permissions/can";

export function InvoicesHeader() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ gap: spacing.xs }}>
        <Text family="heading" size="xxl" accessibilityRole="header">
          Invoices & credit notes
        </Text>
        <Text size="sm" dim>
          Draft, check and finalise tax documents.
        </Text>
      </View>
      <Can permission="invoices.create">
        <View style={{ flexDirection: "row" }}>
          <Button
            title="New invoice"
            leftIcon="add"
            fullWidth={false}
            onPress={() => router.push(dashboardPath("createInvoice"))}
          />
        </View>
      </Can>
    </View>
  );
}
