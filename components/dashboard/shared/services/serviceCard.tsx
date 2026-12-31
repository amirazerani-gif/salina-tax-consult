/**
 * components/dashboard/shared/services/serviceCard.tsx
 * One service of the catalogue, with the web card's content: "Do it yourself"
 * or "Done for you", name, description, features, then the price: "Included"
 * and "Open VAT calculation", the packages, or "Price by offer". The action
 * that starts something shows only with `meta.can_manage`.
 */
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { useOrderSoftware, type Service } from "@/hooks/resources/prod/Services.r";
import { useCardPayment } from "@/hooks/resources/prod/CardPayment.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { useRouter } from "expo-router";
import React from "react";
import { View } from "react-native";
import { serviceKind } from "./serviceKind";

export function ServiceCard({
  service,
  softwareAccess,
  canManage,
}: {
  service: Service;
  softwareAccess: boolean;
  canManage: boolean;
}) {
  const { theme, spacing, radius } = useTheme();
  const router = useRouter();
  const order = useOrderSoftware();
  const card = useCardPayment();
  const kind = serviceKind(service);
  const free = Number(service.price) === 0;

  function start() {
    order.mutate(
      { params: { path: { service: service.id } } },
      {
        onSuccess: async (res) => {
          toast.success(res.message ?? "Done");
          if (res.data.checkout_url) await card.checkout(res.data.checkout_url, res.data.id);
        },
      },
    );
  }

  const software = kind === "software";
  const box = { borderWidth: 1, borderColor: theme.border, borderRadius: radius.md };
  const open = (pathname: ReturnType<typeof dashboardPath>) =>
    router.push({ pathname, params: { id: service.id } } as never);

  return (
    <Card padding={spacing.md} style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.sm }}>
        <Text size="xs" semibold style={{ flex: 1, color: theme.primary, textTransform: "uppercase" }}>
          {software ? "Do it yourself" : "Done for you"}
        </Text>
        {software && softwareAccess ? <Badge label="Active" tone="success" /> : null}
      </View>
      <Text semibold size="lg">
        {service.name}
      </Text>
      <Text size="sm" dim>
        {service.description}
      </Text>
      {software
        ? service.features.map((f) => (
            <View key={f} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <Icon name="checkmark" size={16} color={theme.primary} />
              <Text size="sm" style={{ flex: 1 }}>
                {f}
              </Text>
            </View>
          ))
        : null}

      {software ? (
        <Text family="heading" size="xl">
          {softwareAccess || free ? "Included" : formatMoney(service.price, "AED")}
        </Text>
      ) : null}

      {kind === "professional" ? (
        <View style={box}>
          {service.packages.map((p, i) => (
            <View
              key={p.id}
              style={{ padding: spacing.sm, gap: 2, borderTopWidth: i ? 1 : 0, borderTopColor: theme.border }}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.sm }}>
                <Text size="sm" semibold style={{ flex: 1 }}>
                  {p.name}
                </Text>
                <Text size="sm" semibold>
                  {formatMoney(p.price, "AED")}
                </Text>
              </View>
              <Text size="xs" dim>
                {p.description}
              </Text>
              <Text size="xs" dim>
                Up to {p.max_invoices} invoices · about {p.turnaround_days} days
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {kind === "quote" ? (
        <View style={[box, { padding: spacing.sm, gap: spacing.xs }]}>
          <Text size="sm" semibold>
            Price by offer
          </Text>
          <Text size="sm" dim>
            Tell us about your company and receive fixed-price offers. Compare them, accept one and
            pay; you owe nothing until you accept.
          </Text>
        </View>
      ) : null}

      {!software ? (
        <Text size="xs" dim>
          {kind === "quote"
            ? `You work with ${service.team} throughout. Your documents and FTA login are asked for only after you have paid.`
            : `You work with ${service.team} throughout: upload your documents, follow the progress, then approve the VAT file or ask for changes.`}
        </Text>
      ) : null}

      {software && softwareAccess ? (
        <Button title="Open VAT calculation" onPress={() => router.push(dashboardPath("vat") as never)} />
      ) : null}
      {canManage && software && !softwareAccess ? (
        <Button title="Start using it" loading={order.isPending} onPress={start} />
      ) : null}
      {canManage && !software ? (
        <Button
          title={kind === "quote" ? "Get offers" : "Request this service"}
          onPress={() => open(dashboardPath("requestService/[id]"))}
        />
      ) : null}
    </Card>
  );
}
