/**
 * screens/dashboard/shared/VatClassificationsScreen.tsx
 * Customer & supplier classifications, opened from the VAT calculation
 * screen: the VAT treatment used for a customer's or supplier's lines when a
 * file names none. A note on responsibility, the "Add a classification" form
 * (when `meta.can_manage`) and the list. Pull down to refresh.
 */
import { ClassificationRow } from "@/components/dashboard/shared/vatClassifications/classificationRow";
import { ClassificationForm } from "@/components/dashboard/shared/vatClassifications/classificationForm";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useVatClassifications } from "@/hooks/resources/prod/Vat.r";
import { useTheme } from "@/theme";
import React from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function VatClassificationsScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { data, isPending, isError, refetch, isRefetching } = useVatClassifications();

  if (isPending) return <ScreenLoading />;
  if (isError || !data) {
    return (
      <ScreenError
        message="We couldn't load your classifications"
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
      <ScreenHeader
        title="Customer & supplier classifications"
        description="The VAT treatment used for a customer's or supplier's lines when your file names none. Matching is by TRN, or by name when there is no TRN."
      />
      <Card padding={spacing.md} bg={`${theme.warning}1F`}>
        <Text size="sm">
          A classification is your decision, not a rule of the system: being in a free zone, for
          example, does not by itself make a supply VAT-free. Give the reason (the legal basis or
          the advice you received). Lines that used a classification say so in the reports.
        </Text>
      </Card>
      {data.canManage ? <ClassificationForm /> : null}
      <View style={{ gap: spacing.sm }}>
        {data.items.length === 0 ? (
          <Text dim style={{ textAlign: "center", paddingVertical: spacing.md }}>
            No classifications yet. Without one, a line with no treatment in the file is flagged
            for you to classify.
          </Text>
        ) : (
          data.items.map((item) => (
            <ClassificationRow key={item.id} item={item} canManage={data.canManage} />
          ))
        )}
      </View>
    </ScrollView>
  );
}
