/** Send, change or withdraw an offer. E-invoicing also takes a monthly and/or yearly plan. */
import { isApiError } from "@/api/errors";
import { FormError } from "@/components/auth/formError";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import { useSendOffer, useWithdrawOffer, type MarketJob } from "@/hooks/resources/prod/Provider.r";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import React, { useState } from "react";

export function OfferForm({ job }: { job: MarketJob }) {
  const { theme } = useTheme();
  const send = useSendOffer();
  const withdraw = useWithdrawOffer();
  const offer = job.my_offer;
  const [amount, setAmount] = useState(String(offer?.amount ?? (job.plans_required ? "0" : "")));
  const [monthly, setMonthly] = useState(String(offer?.monthly_amount ?? ""));
  const [yearly, setYearly] = useState(String(offer?.yearly_amount ?? ""));
  const [days, setDays] = useState(String(offer?.days ?? ""));
  const [note, setNote] = useState(offer?.note ?? "");
  const path = { params: { path: { job: job.id } } };
  const errors = isApiError(send.error) ? send.error.fieldErrors : {};
  const share = Number(job.share_percent) / 100;
  const receive = (v: string) => formatMoney(Number(v) * share, "AED");
  const ready = amount !== "" && Number(days) > 0 && (!job.plans_required || !!monthly || !!yearly);

  return (
    <SectionCard title="Send your offer" description="One fixed price for the whole job, as the customer pays it. You can change or withdraw it until the customer accepts an offer.">
      <Input label={job.plans_required ? "Setup fee (once, AED)" : "Price (AED)"} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" error={errors.amount} />
      <Input label="Ready in (days after payment)" value={days} onChangeText={setDays} keyboardType="number-pad" placeholder="e.g. 5" error={errors.days} />
      {job.plans_required ? (
        <>
          <Text size="sm" dim>Ongoing plan: give a monthly price, a yearly price, or both.</Text>
          <Input label="Monthly price (AED)" value={monthly} onChangeText={setMonthly} keyboardType="decimal-pad" error={errors.monthly_amount} />
          <Input label="Yearly price (AED)" value={yearly} onChangeText={setYearly} keyboardType="decimal-pad" error={errors.yearly_amount} />
        </>
      ) : null}
      {amount !== "" ? (
        <Text size="sm">
          You receive {job.share_percent}%: {receive(amount)}
          {monthly ? `, ${receive(monthly)} a month` : ""}
          {yearly ? `, ${receive(yearly)} a year` : ""}
        </Text>
      ) : null}
      <TextArea label="What is included (optional)" value={note} onChangeText={setNote} maxLength={1000} />
      <Text size="xs" dim>The customer reads this. Do not include your name, company, phone, email or links.</Text>
      <FormError message={send.error ? errors.note ?? send.error.message : null} />
      <Button
        title={offer ? "Update offer" : "Send offer"}
        disabled={!ready}
        loading={send.isPending}
        onPress={() =>
          send.mutate(
            {
              ...path,
              body: {
                amount: Number(amount),
                days: Number(days),
                monthly_amount: monthly ? Number(monthly) : null,
                yearly_amount: yearly ? Number(yearly) : null,
                note: note || null,
              },
            },
            { onSuccess: (res) => toast.success(res.message ?? "Offer sent") },
          )
        }
      />
      {offer ? (
        <Button
          title="Withdraw offer"
          variant="ghost"
          labelColor={theme.error}
          loading={withdraw.isPending}
          onPress={() => withdraw.mutate(path, { onSuccess: (res) => toast.success(res.message ?? "Offer withdrawn") })}
        />
      ) : null}
    </SectionCard>
  );
}
