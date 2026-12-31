/** Shown to a provider who is not approved yet: the status and staff's reason. */
import { AuthScreen } from "@/components/auth/authScreen";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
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
  const reason = registration.data?.status_reason;

  return (
    <AuthScreen
      title={me?.provider?.status_label ?? "Registration"}
      subtitle="You can use the marketplace once our team has approved your registration."
      back={false}
    >
      {reason ? <Text>{reason}</Text> : null}
      {registration.data?.can_resubmit ? (
        <Text dim>Update and resubmit your registration on our website.</Text>
      ) : null}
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
