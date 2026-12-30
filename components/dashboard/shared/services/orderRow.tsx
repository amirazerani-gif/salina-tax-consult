/**
 * components/dashboard/shared/services/orderRow.tsx
 * One row of "Orders and payments": service, reference, amount, status and
 * dates and the
 * payment reference. An order that is still waiting for payment can be paid again (a new
 * card payment page) or cancelled, for someone who can manage services.
 */
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { InfoRow } from "@/components/dashboard/shared/sectionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import {
  useCancelOrder,
  usePayOrder,
  type ServiceOrder,
} from "@/hooks/resources/prod/Services.r";
import { openCheckout } from "@/lib/checkout";
import { formatDate, formatNumber } from "@/lib/format";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

const STATUS = {
  pending_payment: "Awaiting payment",
  paid: "Paid",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export function OrderRow({
  item,
  canPay,
}: {
  item: ServiceOrder;
  canPay: boolean;
}) {
  const { spacing } = useTheme();
  const pay = usePayOrder();
  const cancel = useCancelOrder();
  const [ask, setAsk] = useState(false);
  const pending = item.status === "pending_payment";

  return (
    <Card padding={spacing.md} style={{ gap: spacing.xs }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Text semibold>{item.service}</Text>
          <Text size="xs" dim>
            {item.reference} · Ordered {formatDate(item.created_at)}
          </Text>
        </View>
        <Badge
          label={STATUS[item.status]}
          tone={item.status === "paid" ? "success" : pending ? "warning" : "neutral"}
        />
      </View>
      {item.paid_at ? (
        <Text size="xs" dim>
          Paid {formatDate(item.paid_at)}
          {item.payment_reference ? ` · ${item.payment_reference}` : ""}
        </Text>
      ) : null}
      <InfoRow label="AED" value={formatNumber(item.amount)} bold />
      {pending && canPay ? (
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <Button
            title="Pay now"
            size="sm"
            fullWidth={false}
            loading={pay.isPending}
            onPress={() =>
              pay.mutate(
                { params: { path: { order: item.id } } },
                { onSuccess: (res) => void openCheckout(res.data.checkout_url) },
              )
            }
          />
          <Button
            title="Cancel order"
            size="sm"
            variant="outline"
            fullWidth={false}
            onPress={() => setAsk(true)}
          />
        </View>
      ) : null}
      <ConfirmModal
        visible={ask}
        title="Cancel this order?"
        message="Nothing has been charged."
        confirmLabel="Cancel order"
        destructive
        loading={cancel.isPending}
        onClose={() => setAsk(false)}
        onConfirm={() =>
          cancel.mutate(
            { params: { path: { order: item.id } } },
            { onSuccess: () => setAsk(false) },
          )
        }
      />
    </Card>
  );
}
