/** The provider profile: share of each job, profile and services, payout details. */
import { PayoutForm } from "@/components/dashboard/provider/profile/payoutForm";
import { ProfileForm } from "@/components/dashboard/provider/profile/profileForm";
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Text } from "@/components/ui/text";
import { useProviderProfile } from "@/hooks/resources/prod/Provider.r";
import React from "react";

export default function ProviderProfileScreen() {
  const query = useProviderProfile();
  const data = query.data;

  if (query.isPending) return <ScreenLoading />;
  if (!data) {
    return <ScreenError message="We couldn't load your profile" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }

  return (
    <ProviderScroll query={query}>
      <ScreenHeader title="Provider profile" description="Your details and where we pay your earnings. Customers never see this." />
      <SectionCard title="Your share of each job">
        <Text size="sm" dim>
          <Text semibold size="lg" style = {{lineHeight: 20}}>
            {data.share.percent}%
          </Text> of the job value. The amount you earn is always shown on a job before you accept it.
        </Text>
        <Text size="sm" dim>This is for marketplace jobs. For customers you invited, you keep 100% of what they pay and pay a monthly fee instead.</Text>
      </SectionCard>
      <ProfileForm data={data} />
      <PayoutForm payout={data.payout} />
    </ProviderScroll>
  );
}
