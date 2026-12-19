/**
 * screens/dashboard/shared/NewOrganizationScreen.tsx
 * "New organization", opened from the drawer's organization switcher. The
 * same form as the setup screen (CreateOrganizationForm) in the same frame,
 * with a back button. A shared route for every role, at
 * app/(dashboard)/newOrganization. When the organization is created it
 * becomes the current one and the dashboard returns to its home screen (see
 * Organizations.r.ts), so there is nothing to do here afterwards.
 */
import { AuthScreen } from "@/components/auth/authScreen";
import { CreateOrganizationForm } from "@/components/dashboard/shared/organizationSetup/createOrganizationForm";
import React from "react";

export default function NewOrganizationScreen() {
  return (
    <AuthScreen
      title="New organization"
      subtitle="Tell us about the business you will send and receive e-invoices for."
      backFallback="/(dashboard)"
    >
      <CreateOrganizationForm />
    </AuthScreen>
  );
}
