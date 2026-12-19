/**
 * components/dashboard/shared/organizationSetup/organizationChooser.tsx
 * For a user who belongs to organizations but has none selected as current:
 * one row per organization (name, their role, a status badge), and pressing
 * a row makes it the current organization. The organizations come from /me.
 */
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { MeOrganization } from "@/hooks/resources/prod/User.r";
import { useSwitchOrganization } from "@/hooks/resources/prod/Organizations.r";
import { useTheme } from "@/theme";
import React from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

export function OrganizationChooser({
  organizations,
}: {
  organizations: MeOrganization[];
}) {
  const { theme, spacing } = useTheme();
  const switchOrg = useSwitchOrganization();
  const pending = switchOrg.isPending ? switchOrg.variables?.body.organization_id : null;

  return (
    <View style={{ gap: spacing.sm }}>
      {organizations.map((org) => (
        <Pressable
          key={org.id}
          disabled={switchOrg.isPending}
          onPress={() => switchOrg.mutate({ body: { organization_id: org.id } })}
          accessibilityRole="button"
        >
          <Card
            bg={theme.backgroundSecondary}
            padding={spacing.md}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: spacing.md,
            }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text semibold numberOfLines={1}>
                {org.name}
              </Text>
              <Text size="sm" dim>
                {org.role_label}
              </Text>
            </View>
            {pending === org.id ? (
              <ActivityIndicator color={theme.primary} />
            ) : (
              <Badge
                label={org.status}
                tone={org.status === "active" ? "success" : "warning"}
              />
            )}
          </Card>
        </Pressable>
      ))}
    </View>
  );
}
