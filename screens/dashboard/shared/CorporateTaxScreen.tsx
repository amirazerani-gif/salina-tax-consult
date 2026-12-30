/**
 * screens/dashboard/shared/CorporateTaxScreen.tsx
 * Corporate tax: the registration number, "Start a tax return" (needs the
 * number and `meta.can_manage`) and the returns.
 */
import { RegistrationCard } from "@/components/dashboard/shared/corporateTax/registrationCard";
import { ReturnRow } from "@/components/dashboard/shared/corporateTax/returnRow";
import { StartReturnForm } from "@/components/dashboard/shared/corporateTax/startReturnForm";
import { PagedList } from "@/components/dashboard/shared/pagedList";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { Text } from "@/components/ui/text";
import { useTaxReturns } from "@/hooks/resources/prod/Tax.r";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export default function CorporateTaxScreen() {
  const { spacing } = useTheme();
  const query = useTaxReturns();
  const meta = query.data?.meta;

  return (
    <PagedList
      query={query}
      items={query.data?.items ?? []}
      keyExtractor={(item) => item.id}
      renderItem={(item) => <ReturnRow item={item} />}
      header={
        <View style={{ gap: spacing.md }}>
          <ScreenHeader
            title="Corporate tax"
            description="Give us the data for your UAE Corporate Tax return. Our team prepares the return from it."
          />
          {meta ? (
            <>
              <RegistrationCard registration={meta.registration} canManage={meta.can_manage} />
              {meta.can_manage && meta.registration.registered ? (
                <StartReturnForm legalEntities={meta.legal_entities} />
              ) : null}
            </>
          ) : null}
          <Text family="heading" size="xl">
            Your tax returns
          </Text>
        </View>
      }
      emptyMessage="No tax returns yet."
      errorMessage="We couldn't load your tax returns. Pull down to try again."
      footer={
        meta?.disclaimer ? (
          <Text size="xs" dim>
            {meta.disclaimer}
          </Text>
        ) : undefined
      }
    />
  );
}
