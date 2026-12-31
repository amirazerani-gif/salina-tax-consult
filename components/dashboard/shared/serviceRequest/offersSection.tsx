/**
 * components/dashboard/shared/serviceRequest/offersSection.tsx
 * "Your offers" for a request priced by offers, laid out as on the web: the
 * setup fee, monthly and yearly plan (with what a year saves), when it is
 * ready and the note. With `can.choose_offer` a pending offer is taken with
 * "Choose monthly" / "Choose yearly" (or "Accept this offer" when it has no
 * plan prices); the card payment page then opens. Afterwards only
 * "The offer you accepted" stays.
 */
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { useAcceptOffer, type ServiceRequest } from "@/hooks/resources/prod/Services.r";
import { useCardPayment } from "@/hooks/resources/prod/CardPayment.r";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

type Offer = ServiceRequest["offers"][number];

export function OffersSection({
  request,
}: {
  request: ServiceRequest;
}) {
  const { theme, spacing, radius } = useTheme();
  const accept = useAcceptOffer();
  const card = useCardPayment();
  const accepted = request.offers.find((o) => o.status === "accepted");
  const choosing = request.status === "awaiting_offers";
  if (!request.quote || (!accepted && !choosing)) return null;
  const offers = accepted ? [accepted] : request.offers.filter((o) => o.status === "pending");

  function take(offer: Offer, plan?: "monthly" | "yearly") {
    accept.mutate(
      {
        params: { path: { serviceRequest: request.id } },
        body: { offer_id: offer.id, plan },
      },
      {
        onSuccess: async (res) => {
          toast.success(res.message ?? "Offer accepted");
          if (res.data.checkout_url && res.data.order) {
            await card.checkout(res.data.checkout_url, res.data.order.id, request.id);
          }
        },
      },
    );
  }

  return (
    <SectionCard
      title={accepted ? "The offer you accepted" : "Your offers"}
      description={
        accepted
          ? undefined
          : offers.length === 0
            ? "We are collecting offers for you. Nothing is owed until you accept one."
            : `Each offer is handled by ${request.team}: a one-time setup fee plus a monthly or yearly plan, whichever you choose. Accept one, pay, and we start. You pay nothing until you accept.`
      }
    >
      {offers.map((o) => {
        const saving =
          o.monthly_amount && o.yearly_amount
            ? Number(o.monthly_amount) * 12 - Number(o.yearly_amount)
            : 0;
        const busy = (plan?: string) =>
          accept.isPending &&
          accept.variables?.body?.offer_id === o.id &&
          accept.variables?.body?.plan === plan;
        return (
          <View
            key={o.id}
            style={{
              gap: spacing.sm,
              padding: spacing.md,
              borderWidth: 1,
              borderColor: theme.border,
              borderRadius: radius.md,
            }}
          >
            <Text semibold>Offer {o.number}</Text>
            <InfoRow label="Setup (once)" value={formatMoney(o.amount, "AED")} bold />
            {o.monthly_amount ? (
              <InfoRow label="Monthly plan" value={`${formatMoney(o.monthly_amount, "AED")} / month`} bold />
            ) : null}
            {o.yearly_amount ? (
              <View style={{ gap: spacing.xs }}>
                <InfoRow label="Yearly plan" value={`${formatMoney(o.yearly_amount, "AED")} / year`} bold />
                {saving > 0 ? <Badge label={`save ${formatMoney(saving, "AED")}`} tone="success" /> : null}
              </View>
            ) : null}
            <Text size="sm" dim>
              Ready in {o.days} {o.days === 1 ? "day" : "days"} after payment
            </Text>
            {o.note ? <Text size="sm">{o.note}</Text> : null}
            {!accepted && request.can.choose_offer ? (
              <View style={{ gap: spacing.sm }}>
                {o.monthly_amount ? (
                  <Button
                    title="Choose monthly"
                    variant={o.yearly_amount ? "outline" : "solid"}
                    loading={busy("monthly")}
                    disabled={accept.isPending}
                    onPress={() => take(o, "monthly")}
                  />
                ) : null}
                {o.yearly_amount ? (
                  <Button
                    title="Choose yearly"
                    loading={busy("yearly")}
                    disabled={accept.isPending}
                    onPress={() => take(o, "yearly")}
                  />
                ) : null}
                {!o.monthly_amount && !o.yearly_amount ? (
                  <Button title="Accept this offer" loading={busy(undefined)} onPress={() => take(o)} />
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}
    </SectionCard>
  );
}
