/**
 * screens/dashboard/shared/VatScreen.tsx
 * VAT calculation: the list of calculations with what is needed to start
 * one. Top to bottom (components in components/dashboard/shared/vat):
 *
 *   header (+ Customer & supplier classifications)
 *   AccessBanner      when the VAT Calculation Software service is missing
 *   TemplatesCard     1. download the sales / purchase templates
 *   CalculationForm   2. start a calculation for a period (needs access and `canManage`)
 *   the calculations  newest period first, then the disclaimer
 *
 * What a person may do comes from the list's `meta`: `access` (the service),
 * `can_manage` (create) and `can_order` (get the service). A member who can
 * only view sees the list, the templates and the banner.
 */
import { CalculationForm } from "@/components/dashboard/shared/createVatCalculation/calculationForm";
import { PagedList } from "@/components/dashboard/shared/pagedList";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { AccessBanner } from "@/components/dashboard/shared/vat/accessBanner";
import { CalculationRow } from "@/components/dashboard/shared/vat/calculationRow";
import { TemplatesCard } from "@/components/dashboard/shared/vat/templatesCard";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useVatCalculations } from "@/hooks/resources/prod/Vat.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";

export default function VatScreen() {
  const { spacing } = useTheme();
  const query = useVatCalculations();
  const data = query.data;

  return (
    <PagedList
      query={query}
      items={data?.items ?? []}
      keyExtractor={(item) => item.id}
      renderItem={(item) => <CalculationRow item={item} />}
      header={
        <View style={{ gap: spacing.md }}>
          <ScreenHeader
            title="VAT calculation"
            description="Upload your sales and purchase invoices for a period. We check them, calculate the VAT and give you Excel reports to prepare your VAT return."
            action={
              <Button
                title="Customer & supplier classifications"
                variant="outline"
                size="sm"
                fullWidth={false}
                onPress={() => router.push(dashboardPath("vatClassifications"))}
              />
            }
          />
          {data && !data.access ? <AccessBanner canOrder={data.canOrder} /> : null}
          {data ? <TemplatesCard limits={data.limits} /> : null}
          {data?.access && data.canManage ? (
            <CalculationForm legalEntities={data.legalEntities} />
          ) : null}
          <Text family="heading" size="xl">
            Your calculations
          </Text>
        </View>
      }
      emptyMessage="No calculations yet."
      errorMessage="We couldn't load your VAT calculations. Pull down to try again."
      footer={
        data?.disclaimer ? (
          <Text size="xs" dim>
            {data.disclaimer}
          </Text>
        ) : undefined
      }
    />
  );
}
