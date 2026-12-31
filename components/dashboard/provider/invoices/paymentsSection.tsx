/** Payments received outside the platform: mark as paid, part payments, and voiding. */
import { isApiError } from "@/api/errors";
import { FormError } from "@/components/auth/formError";
import { FormModal } from "@/components/dashboard/provider/formModal";
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/dateField";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import { useInvoiceActions, type PaymentBody, type ProviderInvoice } from "@/hooks/resources/prod/ProviderInvoices.r";
import { formatDate, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export function PaymentsSection({ invoice }: { invoice: ProviderInvoice }) {
  const { theme, spacing } = useTheme();
  const { pay, voidPayment } = useInvoiceActions();
  const [recording, setRecording] = useState(false);
  const [voiding, setVoiding] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState<string | null>(null);
  const [method, setMethod] = useState("bank_transfer");
  const [reference, setReference] = useState("");
  const errors = isApiError(pay.error) ? pay.error.fieldErrors : {};
  const owed = invoice.status === "issued" && Number(invoice.balance) > 0;
  const money = (v: string) => formatMoney(v, invoice.currency);
  // The form's date falls back to today, as YYYY-MM-DD in local time.
  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");

  const record = (value: number) =>
    pay.mutate(
      {
        params: { path: { invoice: invoice.id } },
        body: { amount: value, paid_on: date ?? today, method: method as PaymentBody["method"], reference: reference || null },
      },
      { onSuccess: (res) => { setRecording(false); toast.success(res.message ?? "Payment recorded"); } },
    );

  return (
    <SectionCard title="Payments" description={`${money(invoice.amount_paid)} of ${money(invoice.total)} paid`}>
      {owed ? (
        <>
          <Button title={`Mark as paid (${money(invoice.balance)})`} loading={pay.isPending && !recording} onPress={() => record(Number(invoice.balance))} />
          <Button title="Record a part payment" variant="outline" onPress={() => { setAmount(""); setRecording(true); }} />
        </>
      ) : null}
      {invoice.payments.length ? null : <Text size="sm" dim>No payments yet.</Text>}
      {invoice.payments.map((p) => (
        <View key={p.id} style={{ gap: spacing.xs }}>
          <Text size="sm" semibold>{money(p.amount)}{p.voided ? " (voided)" : ""}</Text>
          <Text size="xs" dim>{[formatDate(p.paid_on), p.method, p.reference, p.void_reason].filter(Boolean).join(" · ")}</Text>
          {!p.voided && !p.online ? (
            <Button title="Void" size="sm" variant="ghost" fullWidth={false} labelColor={theme.error} onPress={() => { setReason(""); setVoiding(p.id); }} />
          ) : null}
        </View>
      ))}
      {recording ? (
        <FormModal title="Record a payment" onClose={() => setRecording(false)}>
          <Input label={`Amount (${invoice.currency})`} keyboardType="decimal-pad" value={amount} onChangeText={setAmount} error={errors.amount} />
          <DateField label="Paid on" placeholder="Today" value={date} onChange={setDate} error={errors.paid_on} />
          <Select label="Method" value={method} options={invoice.methods} onChange={(v) => v && setMethod(v)} />
          <Input label="Reference (optional)" value={reference} onChangeText={setReference} />
          <FormError message={pay.error ? pay.error.message ?? null : null} />
          <Button title="Save payment" disabled={!(Number(amount) > 0)} loading={pay.isPending} onPress={() => record(Number(amount))} />
        </FormModal>
      ) : null}
      <ConfirmModal
        visible={!!voiding}
        title="Void this payment?"
        message="It stays listed as voided."
        confirmLabel="Void payment"
        destructive
        loading={voidPayment.isPending}
        onClose={() => setVoiding(null)}
        onConfirm={() => voiding && reason.trim() && voidPayment.mutate({ params: { path: { invoice: invoice.id, payment: voiding } }, body: { reason: reason.trim() } }, { onSuccess: () => setVoiding(null) })}
      >
        <TextArea label="Reason" value={reason} onChangeText={setReason} />
      </ConfirmModal>
    </SectionCard>
  );
}
