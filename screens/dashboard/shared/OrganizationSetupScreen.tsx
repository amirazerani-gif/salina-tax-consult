/**
 * screens/dashboard/shared/OrganizationSetupScreen.tsx
 * What every signed-in, verified user sees until they have a current
 * organization. The dashboard gate (app/(dashboard)/_layout.tsx) renders it
 * in place of the dashboards, so no dashboard route opens without one. It
 * is not a route.
 *
 *   no organizations at all   "Set up your organization": the create form
 *   organizations, none current   "Choose an organization": pick one
 *
 * When /me gains a current organization the gate stops rendering this and
 * sends the user to their dashboard. "Log out" is always available.
 */
import { AuthScreen } from "@/components/auth/authScreen";
import { TextLink } from "@/components/auth/textLink";
import { CreateOrganizationForm } from "@/components/dashboard/shared/organizationSetup/createOrganizationForm";
import { OrganizationChooser } from "@/components/dashboard/shared/organizationSetup/organizationChooser";
import { useLogout } from "@/hooks/resources/prod/Auth.r";
import type { Me } from "@/hooks/resources/prod/User.r";
import React from "react";

export default function OrganizationSetupScreen({ me }: { me: Me }) {
  const { mutate: logout, isPending } = useLogout();
  const hasOrganizations = me.organizations.length > 0;

  return (
    <AuthScreen
      title={hasOrganizations ? "Choose an organization" : "Set up your organization"}
      subtitle={
        hasOrganizations
          ? "Pick the organization you want to work in."
          : "Tell us about the business you will send and receive e-invoices for."
      }
      back={false}
      topLink={
        <TextLink onPress={() => logout()} disabled={isPending} muted>
          Log out
        </TextLink>
      }
    >
      {hasOrganizations ? (
        <OrganizationChooser organizations={me.organizations} />
      ) : (
        <CreateOrganizationForm />
      )}
    </AuthScreen>
  );
}
