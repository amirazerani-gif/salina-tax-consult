/**
 * components/dashboard/shared/dashboard/dashboardHeader.tsx
 * The top of the owner dashboard: the organization's name, today's date with
 * the user's first name and role, and the quick action(s) the backend allows
 * (`can` in GET /dashboard).
 *
 * "Add customer" joins the actions when the customers screen is built.
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import type { Dashboard } from "@/hooks/resources/prod/Dashboard.r";
import { useMe } from "@/hooks/resources/prod/User.r";
import { formatToday } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";

export function DashboardHeader({ data }: { data: Dashboard }) {
  const { spacing } = useTheme();
  const { data: me } = useMe();
  const organization = me?.current_organization;

  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ gap: spacing.xs }}>
        <Text family="heading" size="xxl" accessibilityRole="header">
          {organization?.name ?? "Dashboard"}
        </Text>
        <Text size="sm" dim>
          {formatToday()} · {data.greeting_name}
          {organization ? `, ${organization.role_label.toLowerCase()}` : ""}
        </Text>
      </View>

      {data.can.create_invoice ? (
        <View style={{ flexDirection: "row" }}>
          <Button
            title="New invoice"
            leftIcon="add"
            fullWidth={false}
            onPress={() => router.push(dashboardPath("createInvoice"))}
          />
        </View>
      ) : null}
    </View>
  );
}
