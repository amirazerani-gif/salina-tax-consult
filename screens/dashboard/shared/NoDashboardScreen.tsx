/**
 * screens/dashboard/shared/NoDashboardScreen.tsx
 * What a user sees when their role in the current organization has no mobile
 * dashboard (admin, for now). The dashboard gate renders it in place of the
 * dashboards; it is not a route. They can switch to an organization where
 * their role has one, or log out.
 */
import { AuthScreen } from "@/components/auth/authScreen";
import { TextLink } from "@/components/auth/textLink";
import { OrganizationChooser } from "@/components/dashboard/shared/organizationSetup/organizationChooser";
import { Text } from "@/components/ui/text";
import { useLogout } from "@/hooks/resources/prod/Auth.r";
import type { Me } from "@/hooks/resources/prod/User.r";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export default function NoDashboardScreen({ me }: { me: Me }) {
  const { spacing } = useTheme();
  const { mutate: logout, isPending } = useLogout();
  const organization = me.current_organization;
  const others = me.organizations.filter((o) => o.id !== organization?.id);

  return (
    <AuthScreen
      title="No mobile dashboard yet"
      subtitle={`Your role in ${organization?.name ?? "this organization"} isn't available in the app yet. Use the web app for now.`}
      back={false}
      topLink={
        <TextLink onPress={() => logout()} disabled={isPending} muted>
          Log out
        </TextLink>
      }
    >
      {others.length > 0 ? (
        <View style={{ gap: spacing.sm }}>
          <Text size="sm" dim>
            Or switch to another organization:
          </Text>
          <OrganizationChooser organizations={others} />
        </View>
      ) : null}
    </AuthScreen>
  );
}
