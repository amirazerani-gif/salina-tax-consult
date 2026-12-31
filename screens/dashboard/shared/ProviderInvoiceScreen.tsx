/** One invoice from the provider: the shared document, payments, PDF and card payment. */
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { InvoiceDocument } from "@/components/dashboard/shared/providerInvoices/invoiceDocument";
import { invoiceTone } from "@/components/dashboard/shared/providerInvoices/invoiceRow";
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useConversations, useOpenConversation } from "@/hooks/resources/prod/Messages.r";
import { useDownloadReceivedPdf, usePayReceivedInvoice, useReceivedInvoice } from "@/hooks/resources/prod/MyProvider.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatDate, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { View } from "react-native";

export default function ProviderInvoiceScreen() {
  const { spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useReceivedInvoice(id);
  const pdf = useDownloadReceivedPdf();
  const pay = usePayReceivedInvoice();
  const open = useOpenConversation();
  const canSend = !!useConversations().customer.data?.meta.can_send;
  const invoice = query.data;

  if (query.isPending) return <ScreenLoading />;
  if (!invoice) {
    return <ScreenError message="We couldn't load this invoice" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }

  return (
    <ProviderScroll query={query}>
      <View style={{ gap: spacing.xs }}>
        <Text family="heading" size="xxl">Invoice {invoice.number}</Text>
        <Text size="sm" dim>From {invoice.provider}</Text>
        <View style={{ flexDirection: "row" }}>
          <Badge label={invoice.status_label} tone={invoiceTone(invoice)} />
        </View>
      </View>
      {invoice.can_pay && invoice.payable_online ? (
        <Button title={`Pay ${formatMoney(invoice.balance, invoice.currency)}`} loading={pay.isPending} onPress={() => pay.mutate(invoice.id)} />
      ) : null}
      <Button title="Download PDF" leftIcon="download-outline" variant="outline" loading={pdf.isPending} onPress={() => pdf.mutate({ id: invoice.id, name: invoice.number })} />
      {canSend ? (
        <Button
          title="Message your provider"
          variant="outline"
          loading={open.isPending}
          onPress={() =>
            open.mutate(
              { body: { context_type: "provider_invoice", context_id: invoice.id } },
              { onSuccess: (res) => router.push({ pathname: dashboardPath("chat/[id]"), params: { id: res.data.id } }) },
            )
          }
        />
      ) : null}
      <InvoiceDocument invoice={invoice} />
      {invoice.payments.length ? (
        <SectionCard title="Payments">
          {invoice.payments.map((p) => (
            <InfoRow key={p.id} label={`${formatDate(p.paid_on)}, ${p.method}${p.voided ? " (voided)" : ""}`} value={formatMoney(p.amount, invoice.currency)} />
          ))}
        </SectionCard>
      ) : null}
    </ProviderScroll>
  );
}
