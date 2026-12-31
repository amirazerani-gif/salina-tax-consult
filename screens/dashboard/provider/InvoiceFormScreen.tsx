/** `id` edits that draft; `customer` preselects one. */
import { InvoiceForm } from "@/components/dashboard/provider/invoices/invoiceForm";
import { NoCustomersNotice } from "@/components/dashboard/provider/noCustomersNotice";
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { useInvoice, useInvoiceOptions } from "@/hooks/resources/prod/ProviderInvoices.r";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useState } from "react";

export default function InvoiceFormScreen() {
  const { id, customer } = useLocalSearchParams<{ id?: string; customer?: string }>();
  const options = useInvoiceOptions();
  const invoice = useInvoice(id);
  // Tab screens stay mounted: a new visit starts a fresh form.
  const [visit, setVisit] = useState(0);
  useFocusEffect(useCallback(() => () => setVisit((v) => v + 1), []));

  if (options.isPending || (id && invoice.isPending)) return <ScreenLoading />;
  if (!options.data || (id && !invoice.data)) {
    return <ScreenError message="We couldn't load the invoice form" loading={options.isRefetching} onRetry={() => { void options.refetch(); if (id) void invoice.refetch(); }} />;
  }

  return (
    <ProviderScroll query={options}>
      {options.data.customers.some((c) => c.active) ? (
        <InvoiceForm key={`${visit}-${id}-${customer}`} options={options.data} invoice={id ? invoice.data : undefined} customer={customer} />
      ) : (
        <NoCustomersNotice />
      )}
    </ProviderScroll>
  );
}
