/**
 * screens/dashboard/DashboardHomeScreen.tsx
 * The account home every signed-in user can open, whatever their role. It is
 * the first real dashboard screen and exercises the auth wiring end to end:
 * /me (profile, organizations, role), /auth/sessions (devices) and the logout
 * endpoints.
 *
 * Organization work (creating one, switching, the role dashboards) comes in
 * later passes; for now it only shows the organizations /me reports.
 */
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useLogout } from "@/hooks/resources/prod/Auth.r";
import {
  useLogoutAll,
  useRevokeSession,
  useSessions,
} from "@/hooks/resources/prod/Sessions.r";
import { useMe } from "@/hooks/resources/prod/User.r";
import { useTheme } from "@/theme";
import React from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const formatDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "never";

export default function DashboardHomeScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { data: me } = useMe();
  const { data: sessions, isPending: sessionsLoading } = useSessions();
  const { mutate: revoke, isPending: revoking, variables } = useRevokeSession();
  const { mutate: logout, isPending: loggingOut } = useLogout();
  const { mutate: logoutAll, isPending: loggingOutAll } = useLogoutAll();

  if (!me) return null;
  const current = me.current_organization;
  const needsTwoFactor = me.two_factor_required && !me.two_factor_enabled;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: spacing.lg,
        paddingBottom: insets.bottom + spacing.lg,
        gap: spacing.lg,
        maxWidth: 720,
        width: "100%",
        alignSelf: "center",
      }}
    >
      <View style={{ gap: spacing.xs }}>
        <Text family="heading" size="xl" accessibilityRole="header">
          Hello, {me.name.split(" ")[0]}
        </Text>
        <Text dim>{me.email}</Text>
      </View>

      {needsTwoFactor && (
        <Card
          bg={theme.backgroundSecondary}
          style={{ borderLeftWidth: 3, borderLeftColor: theme.warning }}
        >
          <Text size="sm">
            Your role requires two-factor authentication. Set it up to keep
            full access.
          </Text>
        </Card>
      )}

      <Card style={{ gap: spacing.md }}>
        <Text family="heading" size="lg" semibold accessibilityRole="header">
          Organization
        </Text>
        {current ? (
          <View style={{ gap: spacing.xs }}>
            <Text medium>{current.name}</Text>
            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              <Badge label={current.role_label} />
              <Badge label={current.status} />
            </View>
          </View>
        ) : (
          <Text dim>
            You are not part of an organization yet. Creating or joining one
            comes next.
          </Text>
        )}
        {me.organizations.length > 1 && (
          <Text size="sm" dim>
            You belong to {me.organizations.length} organizations.
          </Text>
        )}
      </Card>

      <Card style={{ gap: spacing.md }}>
        <Text family="heading" size="lg" semibold accessibilityRole="header">
          Signed-in devices
        </Text>
        {sessionsLoading ? (
          <ActivityIndicator color={theme.primary} />
        ) : (
          (sessions ?? []).map((s) => (
            <View
              key={s.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: spacing.md,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text medium numberOfLines={1}>
                  {s.device_name}
                  {s.is_current ? " (this device)" : ""}
                </Text>
                <Text size="xs" dim>
                  Last used {formatDate(s.last_used_at)}
                </Text>
              </View>
              {!s.is_current && (
                <Button
                  title="Sign out"
                  size="sm"
                  variant="outline"
                  fullWidth={false}
                  loading={revoking && variables?.params.path.session === String(s.id)}
                  onPress={() =>
                    revoke({ params: { path: { session: String(s.id) } } })
                  }
                />
              )}
            </View>
          ))
        )}
      </Card>

      <View style={{ gap: spacing.sm }}>
        <Button
          title="Log out"
          size="lg"
          loading={loggingOut}
          onPress={() => logout(undefined)}
        />
        <Button
          title="Log out of all devices"
          size="lg"
          variant="outline"
          loading={loggingOutAll}
          onPress={() => logoutAll(undefined)}
        />
      </View>
    </ScrollView>
  );
}
