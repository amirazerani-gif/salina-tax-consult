/**
 * screens/dashboard/shared/TaxReturnScreen.tsx
 * One Corporate Tax return: status and progress, the team's calculation, the
 * return data, then reopen or delete. Pull down to refresh.
 */
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { taxStatus } from "@/components/dashboard/shared/corporateTax/status";
import { DataForm } from "@/components/dashboard/shared/taxReturn/dataForm";
import { ReviewSection } from "@/components/dashboard/shared/taxReturn/reviewSection";
import { StatusActions } from "@/components/dashboard/shared/taxReturn/statusActions";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { useTaxForm, useTaxReturn } from "@/hooks/resources/prod/Tax.r";
import { useTheme } from "@/theme";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { RefreshControl, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TaxReturnScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useTaxReturn(id);
  const form = useTaxForm();
  const item = query.data;

  if (query.isPending || form.isPending) return <ScreenLoading />;
  if (!item || !form.data) {
    return (
      <ScreenError
        message="We couldn't load this tax return"
        loading={query.isRefetching || form.isRefetching}
        onRetry={() => {
          void query.refetch();
          void form.refetch();
        }}
      />
    );
  }

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={spacing.lg}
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
          refreshing={query.isRefetching}
          onRefresh={() => void query.refetch()}
          tintColor={theme.primary}
        />
      }
    >
      <View style={{ gap: spacing.xs }}>
        <Text family="heading" size="xxl" accessibilityRole="header">
          {item.title}
        </Text>
        <Text size="sm" dim>
          {item.reference} · {item.period}
        </Text>
        <View style={{ flexDirection: "row" }}>
          <Badge {...taxStatus(item.is_draft, item.review.status)} />
        </View>
        <Text size="sm">
          {item.progress.filled} of {item.progress.total} required values filled
        </Text>
      </View>
      <ReviewSection item={item} showReport={form.data.show_calculation && !!item.review.status} />
      <DataForm key={item.id} form={form.data} item={item} />
      <StatusActions item={item} />
      <Text size="xs" dim>
        {form.data.disclaimer}
      </Text>
    </KeyboardAwareScrollView>
  );
}
