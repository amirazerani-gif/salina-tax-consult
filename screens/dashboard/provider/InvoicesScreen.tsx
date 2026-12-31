/** Invoices to your own customers: totals, filters and the list. */
import { InvoiceRow } from "@/components/dashboard/shared/providerInvoices/invoiceRow";
import { NoCustomersNotice } from "@/components/dashboard/provider/noCustomersNotice";
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { useInvoices, type InvoiceFilters } from "@/hooks/resources/prod/ProviderInvoices.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React, { useState } from "react";
import { View } from "react-native";

const STATUSES = [
  ["draft", "Draft"], ["unpaid", "Unpaid"], ["partially_paid", "Partly paid"],
  ["paid", "Paid"], ["overdue", "Overdue"], ["cancelled", "Cancelled"],
].map(([value, label]) => ({ value, label }));
const TOTALS = [["outstanding", "Outstanding"], ["overdue", "Overdue"], ["paid_this_month", "Received this month"]] as const;

export default function InvoicesScreen() {
  const { spacing } = useTheme();
  const [filters, setFilters] = useState<InvoiceFilters>({});
  const query = useInvoices(filters);
  const set = (key: keyof InvoiceFilters) => (v: string | null) => setFilters((f) => ({ ...f, [key]: v || undefined }));
  const meta = query.data?.meta;

  if (query.isError && !query.data) {
    return <ScreenError message="We couldn't load your invoices" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }
  if (query.isPending && !Object.values(filters).some(Boolean)) return <ScreenLoading />;
  const none = meta && !meta.customers.some((c) => c.active);

  return (
    <ProviderScroll query={query}>
      <ScreenHeader
        title="Invoices"
        description="Invoice your own customers for your own work."
        action={<Button title="New invoice" leftIcon="add" fullWidth={false} disabled={!meta || none} onPress={() => router.push(dashboardPath("invoiceForm"))} />}
      />
      {none ? <NoCustomersNotice /> : null}
      {meta ? TOTALS.map(([key, label]) => (
        <Card key={key} padding={spacing.md}>
          <Text size="xs" dim>{label}</Text>
          <Text size="xl" semibold>{formatMoney(meta.totals[key], "AED")}</Text>
        </Card>
      )) : null}
      <Select clearable placeholder="All statuses" value={filters.status} options={STATUSES} onChange={set("status")} />
      <Select clearable placeholder="All customers" value={filters.customer} options={meta?.customers.map((c) => ({ value: c.link_id, label: c.name })) ?? []} onChange={set("customer")} />
      <Input placeholder="Invoice number" value={filters.q ?? ""} onChangeText={set("q")} autoCapitalize="characters" />
      <View style={{ gap: spacing.sm }}>
        {query.data && !query.data.data.length ? <Text dim>No invoices match.</Text> : null}
        {query.data?.data.map((i) => <InvoiceRow key={i.id} invoice={i} />)}
      </View>
    </ProviderScroll>
  );
}
