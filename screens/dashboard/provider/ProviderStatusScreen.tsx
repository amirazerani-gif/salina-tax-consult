/** Shown to a provider who is not approved yet: the registration, with resubmit when asked. */
import { RegistrationView } from "@/components/dashboard/provider/registration/registrationView";
import { AuthScreen } from "@/components/auth/authScreen";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/resources/prod/Auth.r";
import { useProviderRegistration } from "@/hooks/resources/prod/Provider.r";
import { useMe } from "@/hooks/resources/prod/User.r";
import { dashboardPath, setDashboardGroup } from "@/lib/dashboardPath";
import { router } from "expo-router";
import React from "react";

export default function ProviderStatusScreen() {
  const { data: me, refetch, isRefetching } = useMe();
  const registration = useProviderRegistration();
  const logout = useLogout();

  return (
    <AuthScreen
      title={me?.provider?.status_label ?? "Registration"}
      subtitle="You can use the marketplace once our team has approved your registration."
      back={false}
    >
      {registration.data ? <RegistrationView registration={registration.data} /> : null}
      <Button
        title="Check again"
        loading={isRefetching}
        onPress={() => {
          void refetch();
          void registration.refetch();
        }}
      />
      {me?.current_organization ? (
        <Button
          title="Back to my organization"
          variant="outline"
          onPress={() => {
            setDashboardGroup(me.current_organization!.role);
            router.replace(dashboardPath());
          }}
        />
      ) : null}
      <Button title="Log out" variant="outline" loading={logout.isPending} onPress={() => logout.mutate({})} />
    </AuthScreen>
  );
}
