/**
 * screens/dashboard/shared/LegalEntitiesScreen.tsx
 * The registered businesses of this organization that issue and receive
 * invoices, with the ASP notice above them. "Add legal entity" and each
 * row's "Edit" open the dual form (createLegalEntity). The list is short, so
 * it is one request (no paging); pull down to refresh.
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { AspNotice } from "@/components/dashboard/shared/legalEntities/aspNotice";
import { LegalEntityRow } from "@/components/dashboard/shared/legalEntities/legalEntityRow";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useLegalEntities } from "@/hooks/resources/prod/LegalEntities.r";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { RefreshControl, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Can } from "@/components/permissions/can";

export default function LegalEntitiesScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { data, isPending, isError, refetch, isRefetching } = useLegalEntities();

  if (isPending) return <ScreenLoading />;
  if (isError || !data) {
    return (
      <ScreenError
        message="We couldn't load your legal entities"
        loading={isRefetching}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: spacing.md,
        paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
        gap: spacing.sm,
        maxWidth: 720,
        width: "100%",
        alignSelf: "center",
      }}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => void refetch()}
          tintColor={theme.primary}
        />
      }
    >
      <ScreenHeader
        title="Legal entities"
        description="The registered businesses in this organization that issue and receive invoices."
        action={
          <Can permission="legal-entities.manage">
            <Button
              title="Add legal entity"
              leftIcon="add"
              fullWidth={false}
              onPress={() => router.push(dashboardPath("createLegalEntity"))}
            />
          </Can>
        }
      />
      <AspNotice partner={data.partner} />
      {data.items.length === 0 ? (
        <Text dim style={{ textAlign: "center", marginTop: spacing.lg }}>
          No legal entities yet.
        </Text>
      ) : (
        data.items.map((item) => (
          <LegalEntityRow
            key={item.id}
            item={item}
          />
        ))
      )}
    </ScrollView>
  );
}
