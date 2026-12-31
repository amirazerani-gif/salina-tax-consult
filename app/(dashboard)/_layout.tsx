/**
 * app/(dashboard)/_layout.tsx
 * Gate for the signed-in area. The root layout only mounts this group while
 * a session exists, so nothing here handles guests: ending the session
 * anywhere (logout, a 401) unmounts it and the router returns to the public
 * page by itself.
 *
 * What this layout does:
 *  - waits for /me (the splash is already gone, so it shows a spinner)
 *  - offers a retry if /me cannot be loaded
 *  - sends accounts whose email is not verified to /verify-email
 *  - holds users with no current organization on the organization setup
 *    screen (create one, or pick one) before any dashboard can open
 *  - sends signed-in users who land outside a known group to their role's
 *    dashboard group
 *  - shows NoDashboardScreen when the role has no mobile dashboard (admin)
 *  - keeps each role in its own dashboard (owner, accountant, member, viewer)
 *  - remounts the dashboard when the current organization changes
 *  - lets every role open the shared routes (SHARED_ROUTES), e.g. newOrganization
 *
 * Adding a dashboard (e.g. app/(dashboard)/admin/):
 *   1. create the folder with its _layout.tsx and screens
 *   2. add its name to ROLE_GROUPS (the group has the role's name)
 *
 * The role is server state: `me.current_organization.role` from useMe(). This
 * only guards navigation; the backend enforces permissions.
 */
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useMe } from "@/hooks/resources/prod/User.r";
import { setDashboardGroup } from "@/lib/dashboardPath";
import ProviderStatusScreen from "@/screens/dashboard/provider/ProviderStatusScreen";
import NoDashboardScreen from "@/screens/dashboard/shared/NoDashboardScreen";
import OrganizationSetupScreen from "@/screens/dashboard/shared/OrganizationSetupScreen";
import { useTheme } from "@/theme";
import { Redirect, Slot, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

/**
 * The role dashboards. A role's group has the role's name; the role comes
 * from `me.current_organization.role`. Roles without a mobile dashboard
 * (admin) get NoDashboardScreen.
 */
const ROLE_GROUPS = ["owner", "accountant", "member", "viewer"];
/** Top-level groups directly under (dashboard) that are valid destinations. */
// "provider" is not a role: any account with `me.provider` may open it.
const VALID_DASHBOARD_GROUPS = [...ROLE_GROUPS, "provider"];
/** Routes directly under (dashboard) that every role can open. */
const SHARED_ROUTES = ["newOrganization"];

export default function DashboardLayout() {
  const { data: me, isPending, isError, refetch, isRefetching } = useMe();
  // Typed as string[] on purpose: before the first `expo start` generates the
  // typed routes, useSegments() is a one-element tuple and segments[1] fails.
  const segments = useSegments() as string[];
  const router = useRouter();
  const { theme, spacing } = useTheme();

  const verified = !!me?.email_verified;
  const hasOrganization = !!me?.current_organization;
  const role = me?.current_organization?.role;
  const roleGroup = role && ROLE_GROUPS.includes(role) ? role : null;
  const currentGroup = segments[1];
  const provider = me?.provider;
  const inProvider = currentGroup === "provider" && !!provider;
  const knownGroup =
    VALID_DASHBOARD_GROUPS.includes(currentGroup) ||
    SHARED_ROUTES.includes(currentGroup);
  // A role dashboard needs that role, the provider one a registration.
  const blocked =
    (ROLE_GROUPS.includes(currentGroup) && currentGroup !== roleGroup) ||
    (currentGroup === "provider" && !provider);
  // An organization role comes first; a provider-only account lands on provider.
  const homeGroup = roleGroup ?? (provider && !hasOrganization ? "provider" : "");
  // Shared screens build their routes from this (lib/dashboardPath.ts).
  if (homeGroup) setDashboardGroup(inProvider ? "provider" : homeGroup);

  useEffect(() => {
    if (verified && homeGroup && (!knownGroup || blocked)) {
      router.replace(`/(dashboard)/${homeGroup}` as any);
    }
  }, [verified, knownGroup, blocked, homeGroup]);

  if (isError) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.md,
          padding: spacing.lg,
          backgroundColor: theme.background,
        }}
      >
        <Text size="lg" medium>
          We couldn't load your account
        </Text>
        <Text dim style={{ textAlign: "center" }}>
          Check your connection and try again.
        </Text>
        <Button
          title="Try again"
          fullWidth={false}
          loading={isRefetching}
          onPress={() => void refetch()}
        />
      </View>
    );
  }

  if (isPending) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (!verified) return <Redirect href="/verify-email" />;

  // Providers wait for approval before any provider screen opens.
  if (provider && !provider.approved && (inProvider || !hasOrganization)) {
    return <ProviderStatusScreen />;
  }

  // No current organization: nothing else can load, so block here first.
  if (!hasOrganization && !provider) return <OrganizationSetupScreen me={me} />;

  // A role with no mobile dashboard has nowhere to be sent.
  if (!homeGroup && !inProvider) return <NoDashboardScreen me={me} />;

  if (!knownGroup || blocked) {
    // The effect above is redirecting; hold a spinner meanwhile.
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  // Keyed by the organization: switching remounts every dashboard screen, so
  // no tab, filter or form of the old organization survives the switch.
  return <Slot key={me.current_organization?.id ?? "provider"} />;
}
