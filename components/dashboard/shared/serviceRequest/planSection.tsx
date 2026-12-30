/**
 * components/dashboard/shared/serviceRequest/planSection.tsx
 * "Monthly plan" / "Yearly plan", as on the web: price and how it is charged,
 * current period, next renewal, a renewal that is due, the payments, and
 * "Cancel plan" (it stays active to the end of the period).
 */
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import { useCancelPlan, usePayOrder, type ServiceRequest } from "@/hooks/resources/prod/Services.r";
import { openCheckout } from "@/lib/checkout";
import { formatDate, formatMoney } from "@/lib/format";
import { CONTROL_BORDER, useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

const PAYMENT_STATUS = {
  pending_payment: "Awaiting payment",
  paid: "Paid",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export function PlanSection({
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
  const { theme, spacing } = useTheme();
  const cancel = useCancelPlan();
  const pay = usePayOrder();
  const [ask, setAsk] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const plan = request.plan;
  if (!plan) return null;
  const yearly = plan.interval === "yearly";
  const period = (from: string, to: string) => `${formatDate(from)} – ${formatDate(to)}`;

  return (
    <SectionCard
      title={yearly ? "Yearly plan" : "Monthly plan"}
      description={`${formatMoney(plan.amount, "AED")} / ${yearly ? "year" : "month"}${
        plan.automatic ? " · charged automatically by card" : ""
      }`}
      action={<Badge label={plan.status_label} tone={plan.status === "active" ? "success" : "warning"} />}
    >
      {plan.period_start ? (
        <>
          <InfoRow label="Current period" value={period(plan.period_start, plan.period_end)} />
          <InfoRow
            label={plan.cancel_at_period_end ? "Ends" : "Next renewal"}
            value={formatDate(plan.period_end)}
          />
        </>
      ) : null}
      {plan.cancel_at_period_end ? (
        <Text size="sm" style={{ color: theme.warning }}>
          Cancelled. It stays active until {formatDate(plan.period_end)}.
        </Text>
      ) : null}

      {plan.due ? (
        <View style={{ gap: spacing.sm }}>
          <Text size="sm" semibold>
            Renewal due {formatDate(plan.due.due_date)}: {formatMoney(plan.due.amount, "AED")}
          </Text>
          {canPay && cardPayment ? (
            <Button
              title="Pay renewal"
              loading={pay.isPending}
              onPress={() =>
                pay.mutate(
                  { params: { path: { order: plan.due?.order_id ?? "" } } },
                  {
                    onSuccess: async (res) => {
                      await openCheckout(res.data.checkout_url);
                      onPaying();
                    },
                  },
                )
              }
            />
          ) : request.payment_instructions ? (
            <Text size="sm" dim>
              {request.payment_instructions}
            </Text>
          ) : null}
        </View>
      ) : null}

      {plan.payments.length > 0 ? (
        <Text size="sm" semibold>
          Payments
        </Text>
      ) : null}
      {plan.payments.map((p) => (
        <View
          key={p.id}
          style={{ gap: 2, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: theme.border }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.sm }}>
            <Text size="sm" style={{ flex: 1 }}>
              {period(p.period_start, p.period_end)}
            </Text>
            <Text size="sm" semibold>
              {formatMoney(p.amount, "AED")}
            </Text>
          </View>
          {p.first ? (
            <Text size="xs" dim>
              First {yearly ? "year" : "month"} with the setup fee
            </Text>
          ) : null}
          <Text size="xs" dim>
            {p.reference} · {PAYMENT_STATUS[p.status]}
            {p.paid_at ? ` · ${formatDate(p.paid_at)}` : ""}
          </Text>
        </View>
      ))}

      {plan.can_cancel ? (
        <>
          <Button
            title="Cancel plan"
            variant="ghost"
            labelColor={theme.error}
            style={{ borderWidth: CONTROL_BORDER, borderColor: theme.error }}
            size="sm"
            fullWidth={false}
            onPress={() => setAsk(true)}
          />
          <ConfirmModal
            visible={ask}
            title="Cancel your plan?"
            message="Nothing more is charged. The plan stays active until the end of the current period."
            confirmLabel="Cancel plan"
            destructive
            loading={cancel.isPending}
            onClose={() => setAsk(false)}
            onConfirm={() =>
              cancel.mutate(
                {
                  params: { path: { serviceRequest: request.id } },
                  body: { reason: reason || undefined },
                },
                {
                  onSuccess: (res) => {
                    toast.success(res.message ?? "Plan cancelled");
                    setAsk(false);
                    setReason("");
                  },
                  onError: (e) => setError((e as { message?: string }).message ?? "Could not cancel"),
                },
              )
            }
          >
            <TextArea label="Reason (optional)" value={reason} onChangeText={setReason} error={error} />
          </ConfirmModal>
        </>
      ) : null}
    </SectionCard>
  );
}
