/**
 * screens/dashboard/owner/DataExportScreen.tsx
 * Export your data: everything the organization holds (legal entities,
 * customers and suppliers, invoices and credit notes with every finalised
 * version, status history, transmissions, usage and the audit log) as a ZIP.
 * "Prepare export" queues one; the list re-checks by itself while one is
 * being prepared and offers Download once it is ready. Pull down to refresh.
 */
import { ExportRequest } from "@/components/dashboard/owner/dataExport/exportRequest";
import { ExportRow } from "@/components/dashboard/owner/dataExport/exportRow";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Text } from "@/components/ui/text";
import { isPreparing, useDataExports } from "@/hooks/resources/prod/owner/DataExports.r";
import { useTheme } from "@/theme";
import React from "react";
import { RefreshControl, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function DataExportScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { data, isPending, isError, refetch, isRefetching } = useDataExports();

  if (isPending) return <ScreenLoading />;
  if (isError || !data) {
    return (
      <ScreenError
        message="We couldn't load your exports"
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
        title="Export your data"
        description="Download everything your organization holds here: legal entities, customers and suppliers, invoices and credit notes with every finalised version, status history, e-invoicing transmissions, usage and the audit log."
      />
      <ExportRequest
        keepDays={data.keepDays}
        canRequest={data.canRequest}
        preparing={data.items.some(isPreparing)}
      />
      {data.items.length === 0 ? (
        <Text dim style={{ textAlign: "center", marginTop: spacing.lg }}>
          No exports yet.
        </Text>
      ) : (
        data.items.map((item) => <ExportRow key={item.id} item={item} />)
      )}
    </ScrollView>
  );
}
