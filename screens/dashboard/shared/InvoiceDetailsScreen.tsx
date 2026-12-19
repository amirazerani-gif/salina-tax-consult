/**
 * screens/dashboard/shared/InvoiceDetailsScreen.tsx
 * One invoice or credit note, opened from the list, the dashboard or a credit
 * note's "Credits invoice" link (route param `id`). It loads the document
 * (useInvoice) and lays out the sections, each its own component in
 * components/dashboard/shared/invoiceDetails:
 *
 *   DocumentHeader → DocumentActions → PartiesSection → DetailsSection
 *   → LinesSection → TotalsSection → VersionsSection → HistorySection
 *
 * What the user can do comes from the backend's `can` flags (submit, reopen,
 * edit, finalise); see DocumentActions. Pull down to refresh.
 */
import { DetailsSection } from "@/components/dashboard/shared/invoiceDetails/detailsSection";
import { DocumentActions } from "@/components/dashboard/shared/invoiceDetails/documentActions";
import { DocumentHeader } from "@/components/dashboard/shared/invoiceDetails/documentHeader";
import { HistorySection } from "@/components/dashboard/shared/invoiceDetails/historySection";
import { LinesSection } from "@/components/dashboard/shared/invoiceDetails/linesSection";
import { PartiesSection } from "@/components/dashboard/shared/invoiceDetails/partiesSection";
import { TotalsSection } from "@/components/dashboard/shared/invoiceDetails/totalsSection";
import { VersionsSection } from "@/components/dashboard/shared/invoiceDetails/versionsSection";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useInvoice } from "@/hooks/resources/prod/Invoices.r";
import { useTheme } from "@/theme";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { ActivityIndicator, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function InvoiceDetailScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isPending, isError, refetch, isRefetching } = useInvoice(id);

  if (isPending) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (isError || !data) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.md,
          padding: spacing.lg,
          backgroundColor: theme.background,
        }}
      >
        <Text medium>We couldn't load this document</Text>
        <Button
          title="Try again"
          fullWidth={false}
          loading={isRefetching}
          onPress={() => void refetch()}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: spacing.md,
        paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
        gap: spacing.md,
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
      <DocumentHeader invoice={data.invoice} />
      <DocumentActions detail={data} />
      <PartiesSection parties={data.parties} />
      <DetailsSection invoice={data.invoice} />
      <LinesSection invoice={data.invoice} />
      <TotalsSection invoice={data.invoice} />
      <VersionsSection invoice={data.invoice} versions={data.versions} />
      <HistorySection history={data.history} />
    </ScrollView>
  );
}
