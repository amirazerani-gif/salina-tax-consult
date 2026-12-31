/**
 * components/dashboard/shared/serviceRequest/paymentSection.tsx
 * "Payment", only while an order waits for payment: a card payment opens Stripe's page (useCardPayment), which confirms the
 * payment with the backend when the person comes back. Without card payment, the bank transfer instructions are
 * shown instead. Paying needs `can.cancel`'s sibling flag `can_manage`.
 */
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { type ServiceRequest } from "@/hooks/resources/prod/Services.r";
import { useCardPayment } from "@/hooks/resources/prod/CardPayment.r";
import { formatMoney } from "@/lib/format";
import React from "react";

export function PaymentSection({
  request,
  canPay,
  cardPayment,
}: {
  request: ServiceRequest;
  canPay: boolean;
  cardPayment: boolean;
}) {
  const card = useCardPayment();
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
          loading={card.paying}
          onPress={() => void card.pay(order.id, request.id)}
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
