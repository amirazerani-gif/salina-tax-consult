/**
 * components/navigation/drawerContent.tsx
 * The panel that opens above the tab bar. It has two forms:
 *
 *   Links      `links`: one row per tab screen, with the account block under
 *              them. The tab bar builds it from its own screens.
 *   Sections   `sections`: a grouped menu (Overview, Invoicing, Company…)
 *              under the current organization's name and role, then the
 *              account block. The sections come from DRAWER_CONFIG
 *              (lib/constants/DRAWER_CONFIG.ts), one entry per role.
 *
 * A section item with `ready: false` is shown dimmed with a "Soon" badge and
 * does nothing, so the whole menu can be laid out before every screen exists;
 * flip `ready` when the screen lands.
 *
 * The account block: avatar, name, email, an "Account" button (the account
 * page every role can open) and "Sign out".
 *
 * It only navigates and renders. Sizing and animation belong to the tab bar;
 * content that overflows scrolls.
 */
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useLogout } from "@/hooks/resources/prod/Auth.r";
import { useMe } from "@/hooks/resources/prod/User.r";
import type { DrawerNavItem, DrawerSection } from "@/lib/constants/DRAWER_CONFIG";
import { useTheme } from "@/theme";
import { router, usePathname, type Href } from "expo-router";
import React from "react";
import { Pressable, ScrollView, View } from "react-native";

export type DrawerLink = {
  key: string;
  title: string;
  active?: boolean;
  /** Receives the row's color so the icon follows the active state. */
  icon?: (color: string) => React.ReactNode;
  onPress: () => void;
};

type DrawerContentProps = {
  links: DrawerLink[];
  sections?: DrawerSection[];
  /** Closes the panel. Called before navigating away. */
  onClose: () => void;
};

export function DrawerContent({ links, sections, onClose }: DrawerContentProps) {
  const { theme, spacing, radius } = useTheme();
  const pathname = usePathname();
  const { data: me } = useMe();
  const { mutate: logout, isPending } = useLogout();
  const organization = me?.current_organization;

  const go = (href: Href) => {
    onClose();
    router.push(href);
  };

  const isActive = (item: DrawerNavItem) =>
    item.exact
      ? pathname === item.activePath
      : pathname === item.activePath ||
        pathname.startsWith(`${item.activePath}/`);

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}
      showsVerticalScrollIndicator={false}
    >
      {sections ? (
        <>
          {organization ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.sm,
                padding: spacing.sm,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: theme.border,
                backgroundColor: theme.surfaceSecondary,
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
                  {organization.name}
                </Text>
                <Text size="sm" dim>
                  {organization.role_label}
                </Text>
              </View>
            </View>
          ) : null}

          {sections.map((section) => (
            <View key={section.title} style={{ gap: 2 }}>
              <Text size="xs" semibold dim style={{ paddingVertical: spacing.xs }}>
                {section.title}
              </Text>
              {section.items.map((item) => {
                const ready = item.ready !== false;
                const active = ready && isActive(item);
                const color = active ? theme.primary : theme.textPrimary;
                return (
                  <Pressable
                    key={item.key}
                    disabled={!ready}
                    onPress={() => go(item.href)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active, disabled: !ready }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: spacing.sm,
                      paddingVertical: spacing.sm,
                      paddingHorizontal: spacing.sm,
                      borderRadius: radius.sm,
                      backgroundColor: active ? `${theme.primary}14` : "transparent",
                      opacity: ready ? 1 : 0.5,
                    }}
                  >
                    <Icon name={item.icon} size={20} color={color} />
                    <Text
                      medium={active}
                      style={{ color, flex: 1 }}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    {!ready ? <Badge label="Soon" size="sm" /> : null}
                  </Pressable>
                );
              })}
            </View>
          ))}
        </>
      ) : (
        <View>
          {links.map((link) => {
            const color = link.active ? theme.primary : theme.textPrimary;
            return (
              <Pressable
                key={link.key}
                onPress={link.onPress}
                accessibilityRole="button"
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.sm,
                  paddingVertical: spacing.sm,
                }}
              >
                {link.icon?.(color)}
                <Text medium style={{ color }}>
                  {link.title}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={{ height: 1, backgroundColor: theme.border }} />

      <View style={{ gap: spacing.sm }}>
        <View
          style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}
        >
          <Avatar name={me?.name} />
          <View style={{ flex: 1 }}>
            <Text medium numberOfLines={1}>
              {me?.name ?? "Signed in"}
            </Text>
            {me?.email ? (
              <Text size="sm" dim numberOfLines={1}>
                {me.email}
              </Text>
            ) : null}
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Button
              title="Account"
              variant="outline"
              onPress={() => go("/(dashboard)/user")}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              title="Sign out"
              variant="outline"
              loading={isPending}
              onPress={() => logout()}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
