import { RegistrationView } from "@/components/dashboard/provider/registration/registrationView";
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { Button } from "@/components/ui/button";
import { useProviderRegistration } from "@/hooks/resources/prod/Provider.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { router } from "expo-router";
import React from "react";

export default function RegistrationScreen() {
  const query = useProviderRegistration();
  if (query.isPending) return <ScreenLoading />;
  if (!query.data) {
    return <ScreenError message="We couldn't load your registration" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }

  return (
    <ProviderScroll query={query}>
      <ScreenHeader title="Provider registration" />
      <RegistrationView registration={query.data} />
      {query.data.status === "approved" ? (
        <Button title="Profile and payout details" variant="outline" onPress={() => router.push(dashboardPath("providerProfile"))} />
      ) : null}
    </ProviderScroll>
  );
}
