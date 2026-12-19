/**
 * components/navigation/organizationSwitcher.tsx
 * The organization card at the top of the drawer, as a dropdown: it shows
 * the current organization (name and the user's role) and opens a list of
 * all the user's organizations with a check on the current one, and a
 * "New organization" row.
 *
 *   pressing another organization   switches to it (useSwitchOrganization):
 *                                   the drawer closes, the dashboard goes
 *                                   back to its home screen for the role the
 *                                   user has there and remounts with fresh data
 *   "New organization"              closes the drawer and opens the shared
 *                                   /newOrganization screen
 *
 * The organizations and the current one come from /me.
 */
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useSwitchOrganization } from "@/hooks/resources/prod/Organizations.r";
import { useMe } from "@/hooks/resources/prod/User.r";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

export function OrganizationSwitcher({ onClose }: { onClose: () => void }) {
  const { theme, spacing, radius } = useTheme();
  const { data: me } = useMe();
  const switchOrg = useSwitchOrganization();
  const current = me?.current_organization;
  if (!current) return null;

  return (
    <Dropdown
      panelWidth="trigger"
      maxHeight={280}
      trigger={({ open, toggle }) => (
        <Pressable
          onPress={toggle}
          disabled={switchOrg.isPending}
          accessibilityRole="button"
          accessibilityLabel="Switch organization"
          accessibilityState={{ expanded: open }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            padding: spacing.sm,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: open ? theme.primary : theme.border,
            backgroundColor: theme.surfaceSecondary,
            width: "100%",
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: radius.sm,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: `${theme.primary}1F`,
            }}
          >
            <Icon name="business-outline" size={18} color={theme.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text semibold numberOfLines={1}>
              {current.name}
            </Text>
            <Text size="sm" dim>
              {current.role_label}
            </Text>
          </View>
          {switchOrg.isPending ? (
            <ActivityIndicator color={theme.primary} />
          ) : (
            <Icon name="chevron-expand-outline" size={18} color={theme.textSecondary} />
          )}
        </Pressable>
      )}
    >
      <Text
        size="xs"
        semibold
        dim
        style={{ paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.xs }}
      >
        Organizations
      </Text>
      {me.organizations.map((org) => (
        <DropdownItem
          key={org.id}
          label={org.name}
          selected={org.id === current.id}
          onPress={() => {
            if (org.id === current.id) return;
            onClose();
            switchOrg.mutate({ body: { organization_id: org.id } });
          }}
        />
      ))}
      <View style={{ height: 1, backgroundColor: theme.border, marginVertical: spacing.xs }} />
      <DropdownItem
        label="New organization"
        icon="add"
        onPress={() => {
          onClose();
          router.push("/(dashboard)/newOrganization");
        }}
      />
    </Dropdown>
  );
}
