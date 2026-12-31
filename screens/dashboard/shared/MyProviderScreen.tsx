/** The provider who invited this company: contact, requests and latest invoices. */
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { InvoiceRow } from "@/components/dashboard/shared/providerInvoices/invoiceRow";
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useConversations, useOpenConversation } from "@/hooks/resources/prod/Messages.r";
import { useMyProvider } from "@/hooks/resources/prod/MyProvider.r";
import { useMe } from "@/hooks/resources/prod/User.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatDate, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable } from "react-native";

export default function MyProviderScreen() {
  const { spacing } = useTheme();
  const query = useMyProvider();
  const open = useOpenConversation();
  const canSend = !!useConversations().customer.data?.meta.can_send;
  // Members have no service request screen.
  const canOpenRequest = useMe().data?.current_organization?.role !== "member";

  if (query.isPending) return <ScreenLoading />;
  if (!query.data) {
    return <ScreenError message="We couldn't load your provider" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }
  const { provider, requests, invoices } = query.data;

  return (
    <ProviderScroll query={query}>
      <SectionCard title={provider.name} description={provider.description}>
        <InfoRow label="Contact" value={provider.contact} />
        <InfoRow label="Email" value={provider.email} />
        <InfoRow label="Emirate" value={provider.emirate} />
        <InfoRow label="With them since" value={provider.since ? formatDate(provider.since) : null} />
        {canSend ? (
          <Button
            title="Message"
            leftIcon="chatbubbles-outline"
            loading={open.isPending}
            onPress={() =>
              open.mutate(
                { body: { context_type: "general" } },
                { onSuccess: (res) => router.push({ pathname: dashboardPath("chat/[id]"), params: { id: res.data.id } }) },
              )
            }
          />
        ) : null}
      </SectionCard>

      <Text family="heading" size="lg">Requests</Text>
      {requests.length ? null : <Text dim>No requests yet.</Text>}
      {requests.map((r) => (
        <Pressable
          key={r.id}
          disabled={!canOpenRequest}
          onPress={() => router.push({ pathname: dashboardPath("serviceRequest/[id]"), params: { id: r.id } })}
        >
          <SectionCard title={r.service} description={`${r.reference}, ${r.status_label}`}>
            <InfoRow label="Amount" value={formatMoney(r.amount, "AED")} />
            {r.needs_action ? <Text size="sm">Needs your action.</Text> : null}
          </SectionCard>
        </Pressable>
      ))}

      <Text family="heading" size="lg">Latest invoices</Text>
      {invoices.length ? null : <Text dim>No invoices yet.</Text>}
      {invoices.map((i) => (
        <InvoiceRow key={i.id} invoice={i} received />
      ))}
      <Button title="All provider invoices" variant="outline" style={{ marginTop: spacing.xs }} onPress={() => router.push(dashboardPath("providerInvoices"))} />
    </ProviderScroll>
  );
}
