/**
 * screens/dashboard/owner/ReceivedDetailsScreen.tsx
 * One document a supplier sent you (route param `id`), opened from the
 * received list. It loads the document (useReceivedDocument) and lays out the
 * sections from components/dashboard/owner/receivedDetails:
 *
 *   ReceivedHeader (with the review button) → ReceivedInfoSection
 *   → ReceivedLinesSection → ReceivedTotalsSection
 *
 * Pull down to refresh.
 */
import { ReceivedHeader } from "@/components/dashboard/owner/receivedDetails/receivedHeader";
import { ReceivedInfoSection } from "@/components/dashboard/owner/receivedDetails/receivedInfoSection";
import { ReceivedLinesSection } from "@/components/dashboard/owner/receivedDetails/receivedLinesSection";
import { ReceivedTotalsSection } from "@/components/dashboard/owner/receivedDetails/receivedTotalsSection";
import { ScreenError, ScreenLoading } from "@/components/dashboard/owner/screenState";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { useReceivedDocument } from "@/hooks/resources/prod/owner/Received.r";
import { useTheme } from "@/theme";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { RefreshControl, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ReceivedDetailsScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isPending, isError, refetch, isRefetching } =
    useReceivedDocument(id);

  if (isPending) return <ScreenLoading />;
  if (isError || !data) {
    return (
      <ScreenError
        message="We couldn't load this document"
        loading={isRefetching}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: spacing.lg,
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
      <ReceivedHeader doc={data} />
      <ReceivedInfoSection doc={data} />
      <ReceivedLinesSection doc={data} />
      <ReceivedTotalsSection doc={data} />
    </ScrollView>
  );
}
