/**
 * components/dashboard/shared/serviceRequest/paymentSection.tsx
 * "Payment", only while an order waits for payment: a card payment opens Stripe's page in the browser sheet; when the sheet is
 * closed the screen re-checks the order every few seconds until it is paid
 * (`onPaying`). Without card payment, the bank transfer instructions are
 * shown instead. Paying needs `can.cancel`'s sibling flag `can_manage`.
 */
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { usePayOrder, type ServiceRequest } from "@/hooks/resources/prod/Services.r";
import { openCheckout } from "@/lib/checkout";
import { formatMoney } from "@/lib/format";
import React from "react";

export function PaymentSection({
  request,
  canPay,
  cardPayment,
  onPaying,
}: {
  request: ServiceRequest;
  canPay: boolean;
  cardPayment: boolean;
  onPaying: () => void;
}) {
  const pay = usePayOrder();
  const order = request.order;
  // Once paid, the payment shows under "Request details"; a renewal is paid in the plan card.
  if (!order || order.status !== "pending_payment" || request.plan?.due) return null;

  return (
    <SectionCard
      title="Payment"
      action={<Badge label="Awaiting payment" tone="warning" />}
    >
      <Text size="sm">
        {order.reference} · {formatMoney(order.amount, "AED")}
      </Text>
      {canPay && cardPayment ? (
        <Button
          title="Pay by card"
          leftIcon="card-outline"
          loading={pay.isPending}
          onPress={() =>
            pay.mutate(
              { params: { path: { order: order.id } } },
              {
                onSuccess: async (res) => {
                  await openCheckout(res.data.checkout_url);
                  onPaying();
                },
              },
            )
          }
        />
      ) : null}
      {request.payment_instructions ? (
        <Text size="sm" dim>
          {request.payment_instructions}
        </Text>
      ) : null}
    </SectionCard>
  );
}
