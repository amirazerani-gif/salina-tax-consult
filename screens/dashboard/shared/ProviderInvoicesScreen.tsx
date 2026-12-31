/** Invoices received from the company's provider. */
import { PagedList } from "@/components/dashboard/shared/pagedList";
import { InvoiceRow } from "@/components/dashboard/shared/providerInvoices/invoiceRow";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { useReceivedInvoices } from "@/hooks/resources/prod/MyProvider.r";
import { formatMoney } from "@/lib/format";
import React from "react";

export default function ProviderInvoicesScreen() {
  const query = useReceivedInvoices();
  const outstanding = query.data?.outstanding;
  return (
    <PagedList
      query={query}
      items={query.data?.items ?? []}
      keyExtractor={(i) => i.id}
      renderItem={(i) => <InvoiceRow invoice={i} received />}
      emptyMessage="No invoices from your provider yet."
      errorMessage="We couldn't load your invoices"
      header={
        <ScreenHeader
          title="Provider invoices"
          description={outstanding ? `Outstanding: ${formatMoney(outstanding, "AED")}` : undefined}
        />
      }
    />
  );
}
