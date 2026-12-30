/**
 * screens/dashboard/shared/ServiceRequestScreen.tsx
 * The workspace of one service request, in the web page's order read as one
 * column: header, progress steps, offers, payment, plan, the documents notice,
 * FTA login, connections, documents, deliverables, messages, request details,
 * timeline and "Something wrong?". Each section shows what the request's own
 * flags allow. After a card payment the screen re-checks the order every 4
 * seconds until it is paid (at most about two minutes). Pull down to refresh.
 */
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { DeliverablesSection } from "@/components/dashboard/shared/serviceRequest/deliverablesSection";
import { DocumentsSection } from "@/components/dashboard/shared/serviceRequest/documentsSection";
import { LoginSection } from "@/components/dashboard/shared/serviceRequest/loginSection";
import { MessagesSection } from "@/components/dashboard/shared/serviceRequest/messagesSection";
import { ConnectionsSection } from "@/components/dashboard/shared/serviceRequest/connectionsSection";
import { OffersSection } from "@/components/dashboard/shared/serviceRequest/offersSection";
import { PaymentSection } from "@/components/dashboard/shared/serviceRequest/paymentSection";
import { PlanSection } from "@/components/dashboard/shared/serviceRequest/planSection";
import { ProblemSection } from "@/components/dashboard/shared/serviceRequest/problemSection";
import { DetailsSection } from "@/components/dashboard/shared/serviceRequest/detailsSection";
import { DocumentsAlert } from "@/components/dashboard/shared/serviceRequest/documentsAlert";
import { HeaderSection } from "@/components/dashboard/shared/serviceRequest/headerSection";
import { Stepper } from "@/components/dashboard/shared/serviceRequest/stepper";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { useServiceRequest } from "@/hooks/resources/prod/Services.r";
import { useTheme } from "@/theme";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { RefreshControl } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const POLL_LIMIT_MS = 2 * 60 * 1000;

export default function ServiceRequestScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pollingSince, setPollingSince] = useState<number | null>(null);
  const { data, isPending, isError, refetch, isRefetching } = useServiceRequest(id, {
    poll: pollingSince !== null,
  });

  const paid = data?.request.order?.status !== "pending_payment";
  useEffect(() => {
    if (pollingSince === null) return;
    if (paid) {
      setPollingSince(null);
      return;
    }
    const t = setTimeout(() => setPollingSince(null), POLL_LIMIT_MS - (Date.now() - pollingSince));
    return () => clearTimeout(t);
  }, [pollingSince, paid]);

  if (isPending) return <ScreenLoading />;
  if (isError || !data) {
    return (
      <ScreenError
        message="We couldn't load this request"
        loading={isRefetching}
        onRetry={() => void refetch()}
      />
    );
  }
  const { request, can_manage, card_payment, categories, upload } = data;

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
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => void refetch()}
          tintColor={theme.primary}
        />
      }
    >
      <HeaderSection request={request} />
      <Stepper steps={request.steps} completed={request.status === "completed"} />
      <OffersSection request={request} onPaying={() => setPollingSince(Date.now())} />
      <PaymentSection
        request={request}
        canPay={can_manage}
        cardPayment={card_payment}
        onPaying={() => setPollingSince(Date.now())}
      />
      <PlanSection
        request={request}
        canPay={can_manage}
        cardPayment={card_payment}
        onPaying={() => setPollingSince(Date.now())}
      />
      <DocumentsAlert request={request} />
      <LoginSection request={request} />
      <ConnectionsSection request={request} />
      <DocumentsSection request={request} meta={{ categories, upload }} />
      <DeliverablesSection request={request} />
      <MessagesSection request={request} />
      <DetailsSection request={request} />
      <ProblemSection request={request} />
    </KeyboardAwareScrollView>
  );
}
