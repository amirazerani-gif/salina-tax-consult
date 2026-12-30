/**
 * screens/dashboard/shared/ServiceRequestFormScreen.tsx
 * Opened from a service card with the service id: loads the service with its
 * form options (companies, emirates, filing frequencies, required documents)
 * and shows the request form for it.
 */
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { RequestForm } from "@/components/dashboard/shared/serviceRequestForm/requestForm";
import { serviceKind } from "@/components/dashboard/shared/services/serviceKind";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { useService } from "@/hooks/resources/prod/Services.r";
import { useTheme } from "@/theme";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ServiceRequestFormScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isPending, isError, refetch, isRefetching } = useService(id);

  if (isPending) return <ScreenLoading />;
  if (isError || !data) {
    return (
      <ScreenError
        message="We couldn't load this service"
        loading={isRefetching}
        onRetry={() => void refetch()}
      />
    );
  }
  const quote = serviceKind(data.service) === "quote";

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={spacing.md}
      contentContainerStyle={{
        padding: spacing.md,
        paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
        gap: spacing.md,
        maxWidth: 720,
        width: "100%",
        alignSelf: "center",
      }}
    >
      <ScreenHeader
        title={quote ? `Get offers: ${data.service.name}` : data.service.name}
        description={quote ? undefined : `Ready in about ${data.service.turnaround_days} days.`}
      />
      <RequestForm
        service={data.service}
        options={{
          legal_entities: data.legal_entities,
          emirates: data.emirates,
          filing_frequencies: data.filing_frequencies,
          payment_instructions: data.payment_instructions,
        }}
      />
    </KeyboardAwareScrollView>
  );
}
