/**
 * screens/dashboard/shared/DashboardScreen.tsx
 * The owner's dashboard tab. It loads GET /dashboard once (useDashboard) and
 * lays out the sections, each its own component in components/dashboard/shared/dashboard:
 *
 *   DashboardHeader → NetworkNotice → SetupChecklist → AttentionSection
 *   → ProblemsSection → GlanceSection → PipelineSection
 *   → MonthlyChartSection → RecentSection → UsageSection
 *
 * Pull down to refresh. Sections hide themselves when they have nothing to
 * show (no attention items, no problems, setup complete).
 */
import { AttentionSection } from "@/components/dashboard/shared/dashboard/attentionSection";
import { DashboardHeader } from "@/components/dashboard/shared/dashboard/dashboardHeader";
import { GlanceSection } from "@/components/dashboard/shared/dashboard/glanceSection";
import { MonthlyChartSection } from "@/components/dashboard/shared/dashboard/monthlyChartSection";
import { NetworkNotice } from "@/components/dashboard/shared/dashboard/networkNotice";
import { PipelineSection } from "@/components/dashboard/shared/dashboard/pipelineSection";
import { ProblemsSection } from "@/components/dashboard/shared/dashboard/problemsSection";
import { RecentSection } from "@/components/dashboard/shared/dashboard/recentSection";
import { SetupChecklist } from "@/components/dashboard/shared/dashboard/setupChecklist";
import { UsageSection } from "@/components/dashboard/shared/dashboard/usageSection";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useDashboard } from "@/hooks/resources/prod/Dashboard.r";
import { useTheme } from "@/theme";
import React from "react";
import { ActivityIndicator, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {Can} from "@/components/permissions/can";

export default function DashboardScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { data, isPending, isError, refetch, isRefetching } = useDashboard();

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
        <Text medium>We couldn't load the dashboard</Text>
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
        gap: spacing.lg,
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
      <DashboardHeader data={data} />
      <NetworkNotice data={data} />
      <SetupChecklist data={data} />
      <AttentionSection data={data} />
      <ProblemsSection data={data} />
      <GlanceSection data={data} />
      <PipelineSection data={data} />
      <MonthlyChartSection data={data} />
      <RecentSection data={data} />
      <Can permission="billing.manage" >
        <UsageSection data={data} />
      </Can>
    </ScrollView>
  );
}
