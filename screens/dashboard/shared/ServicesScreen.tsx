/**
 * screens/dashboard/shared/ServicesScreen.tsx
 * Services: the catalogue (VAT Calculation Software, the professional VAT
 * service, e-invoicing setup), "Your service requests" and "Orders and
 * payments". The buttons that start something follow `meta.can_manage`.
 * Requests and orders load a page at a time with "Load more". Pull down to
 * refresh. After a card payment the order list refreshes when the person
 * returns to this screen.
 */
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { OrderRow } from "@/components/dashboard/shared/services/orderRow";
import { RequestRow } from "@/components/dashboard/shared/services/requestRow";
import { ServiceCard } from "@/components/dashboard/shared/services/serviceCard";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import {
  useServiceOrders,
  useServiceRequests,
  useServices,
} from "@/hooks/resources/prod/Services.r";
import { useTheme } from "@/theme";
import { useFocusEffect } from "expo-router";
import React, { useCallback } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ServicesScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const services = useServices();
  const requests = useServiceRequests();
  const orders = useServiceOrders();

  const { refetch: refetchServices } = services;
  const { refetch: refetchOrders } = orders;
  useFocusEffect(
    useCallback(() => {
      void refetchServices();
      void refetchOrders();
    }, [refetchServices, refetchOrders]),
  );

  if (services.isPending) return <ScreenLoading />;
  if (services.isError || !services.data) {
    return (
      <ScreenError
        message="We couldn't load the services"
        loading={services.isRefetching}
        onRetry={() => void services.refetch()}
      />
    );
  }
  const data = services.data;
  const refreshing = services.isRefetching || requests.isRefetching || orders.isRefetching;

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
          refreshing={refreshing}
          tintColor={theme.primary}
          onRefresh={() => {
            void services.refetch();
            void requests.refetch();
            void orders.refetch();
          }}
        />
      }
    >
      <ScreenHeader
        title="Services"
        description="VAT, Corporate Tax and e-invoicing: do it yourself with our software, or have our team do it for you."
      />
      {data.items.map((s) => (
        <ServiceCard
          key={s.id}
          service={s}
          softwareAccess={data.softwareAccess}
          canManage={data.canManage}
        />
      ))}

      <View style={{ gap: spacing.sm }}>
        <Text family="heading" size="lg">
          Your service requests
        </Text>
        {requests.data && requests.data.length > 0 ? (
          <>
            {requests.data.map((r) => (
              <RequestRow key={r.id} item={r} />
            ))}
            {requests.hasNextPage ? (
              <Button
                title="Load more"
                variant="outline"
                loading={requests.isFetchingNextPage}
                onPress={() => void requests.fetchNextPage()}
              />
            ) : null}
          </>
        ) : (
          <Text size="sm" dim>
            {requests.isPending ? "Loading…" : "No requests yet."}
          </Text>
        )}
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text family="heading" size="lg">
          Orders and payments
        </Text>
        {orders.data && orders.data.length > 0 ? (
          <>
            {orders.data.map((o) => (
              <OrderRow key={o.id} item={o} canPay={data.canManage && data.cardPayment} />
            ))}
            {orders.hasNextPage ? (
              <Button
                title="Load more"
                variant="outline"
                loading={orders.isFetchingNextPage}
                onPress={() => void orders.fetchNextPage()}
              />
            ) : null}
          </>
        ) : (
          <Text size="sm" dim>
            {orders.isPending ? "Loading…" : "No orders yet."}
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
