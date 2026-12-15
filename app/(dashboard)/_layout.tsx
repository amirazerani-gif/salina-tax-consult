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
 *  - sends signed-in users who land outside a known group to DEFAULT_GROUP
 *
 * Adding a group (e.g. app/(dashboard)/admin/):
 *   1. create the folder with its _layout.tsx and screens
 *   2. add its name to VALID_DASHBOARD_GROUPS
 *
 * Roles: they are server state. Per-group role and permission checks go
 * here, reading `me.organizations` / `me.current_organization` (role and
 * permissions) from useMe(), and redirect to the matching group.
 */
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useMe } from "@/hooks/resources/prod/User.r";
import { useTheme } from "@/theme";
import { Redirect, Slot, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

/** Top-level groups directly under (dashboard) that are valid destinations. */
const VALID_DASHBOARD_GROUPS = ["user"];
/** Where signed-in users land when no valid group is in the URL. */
const DEFAULT_GROUP = "user";

export default function DashboardLayout() {
  const { data: me, isPending, isError, refetch, isRefetching } = useMe();
  // Typed as string[] on purpose: before the first `expo start` generates the
  // typed routes, useSegments() is a one-element tuple and segments[1] fails.
  const segments = useSegments() as string[];
  const router = useRouter();
  const { theme, spacing } = useTheme();

  const verified = !!me?.email_verified;
  const currentGroup = segments[1];
  const knownGroup = VALID_DASHBOARD_GROUPS.includes(currentGroup);

  useEffect(() => {
    if (verified && !knownGroup) {
      router.replace(`/(dashboard)/${DEFAULT_GROUP}` as any);
    }
  }, [verified, knownGroup]);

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

  if (!knownGroup) {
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

  return <Slot />;
}
