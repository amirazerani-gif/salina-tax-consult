/** The invoice as it reads: seller, buyer, lines and totals. */
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Text } from "@/components/ui/text";
import type { ReceivedInvoice } from "@/hooks/resources/prod/MyProvider.r";
import type { ProviderInvoice } from "@/hooks/resources/prod/ProviderInvoices.r";
import { formatDate, formatMoney } from "@/lib/format";
import React from "react";
import { View } from "react-native";

export function InvoiceDocument({ invoice }: { invoice: ProviderInvoice | ReceivedInvoice }) {
  const money = (v: string) => formatMoney(v, invoice.currency);
  const { seller, buyer } = invoice;
  return (
    <SectionCard title={invoice.title}>
      {seller ? <Text size="sm" dim>{[seller.name, seller.address, seller.emirate, seller.country, seller.trn && `TRN ${seller.trn}`, seller.email].filter(Boolean).join("\n")}</Text> : null}
      <InfoRow label="Bill to" value={buyer?.name ?? invoice.customer} />
      {buyer?.trn ? <InfoRow label="Customer TRN" value={buyer.trn} /> : null}
      <InfoRow label="Invoice date" value={formatDate(invoice.issue_date)} />
      <InfoRow label="Due date" value={invoice.due_date ? formatDate(invoice.due_date) : null} />
      {invoice.items.map((i, n) => (
        <View key={n}>
          <Text size="sm" semibold>{i.description}</Text>
          <Text size="xs" dim>{Number(i.quantity)} × {money(i.unit_price)} · VAT {money(i.vat)} ({Number(i.vat_rate)}%) · {money(i.total)}</Text>
        </View>
      ))}
      <InfoRow label="Subtotal" value={money(invoice.subtotal)} />
      <InfoRow label="VAT" value={money(invoice.vat_total)} />
      <InfoRow label="Total" value={money(invoice.total)} bold />
      {invoice.notes ? <Text size="sm">{invoice.notes}</Text> : null}
      {invoice.cancel_reason ? <Text size="sm">Cancelled: {invoice.cancel_reason}</Text> : null}
    </SectionCard>
  );
}
