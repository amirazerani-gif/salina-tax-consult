/** One customer: profile, actions, shared documents, their requests and your invoices. */
import { RequestModal } from "@/components/dashboard/provider/customers/requestModal";
import { InvoiceRow } from "@/components/dashboard/provider/invoices/invoiceRow";
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useCustomer, useDownloadSharedFile } from "@/hooks/resources/prod/ProviderCustomers.r";
import { useOpenConversation } from "@/hooks/resources/prod/ProviderMessages.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatBytes, formatDate, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Pressable, View } from "react-native";

export default function CustomerScreen() {
  const { spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useCustomer(id);
  const download = useDownloadSharedFile(id);
  const open = useOpenConversation();
  const [requesting, setRequesting] = useState(false);
  const data = query.data;

  if (query.isPending) return <ScreenLoading />;
  if (!data) {
    return <ScreenError message="We couldn't load this customer" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }
  const c = data.customer;
  const active = c.status === "active";

  return (
    <ProviderScroll query={query}>
      <View>
        <Text family="heading" size="xxl">{c.name}</Text>
        <Text size="sm" dim>Your customer since {formatDate(c.started_at)}.</Text>
      </View>
      {active ? (
        <View style={{ gap: spacing.sm }}>
          <Button title="Request a service" disabled={!data.services.length} onPress={() => setRequesting(true)} />
          <Button
            title="Message"
            variant="outline"
            leftIcon="chatbubble-outline"
            loading={open.isPending}
            onPress={() =>
              open.mutate(
                { body: { organization_id: c.organization_id } as never },
                { onSuccess: (res) => router.push({ pathname: dashboardPath("chat/[id]"), params: { id: res.data.id } }) },
              )
            }
          />
          <Button title="New invoice" variant="outline" onPress={() => router.push({ pathname: dashboardPath("invoiceForm"), params: { customer: c.id } })} />
        </View>
      ) : null}
      <SectionCard title="Profile">
        <InfoRow label="Account" value={c.account_status === "active" ? "Active" : "Suspended"} />
        <InfoRow label="Contact" value={c.contact.name} />
        <InfoRow label="Email" value={c.contact.email} />
        <InfoRow label="Phone" value={c.contact.phone} />
        <InfoRow label="Legal entities" value={c.legal_entities.map((e) => e.name).join(", ")} />
        <InfoRow label="Your notes" value={c.business_details} />
      </SectionCard>
      <SectionCard title="Shared documents" description="Files they shared with you from their Drive.">
        {data.drive.length ? null : <Text size="sm" dim>Nothing shared yet.</Text>}
        {data.drive.map((f) => (
          <View key={f.id} style={{ gap: spacing.xs }}>
            <Text size="sm" semibold>{f.name}</Text>
            <Text size="xs" dim>{[f.path, formatBytes(f.size), formatDate(f.updated_at)].filter(Boolean).join(" · ")}</Text>
            <Button title="Download" size="sm" variant="outline" fullWidth={false} onPress={() => download.mutate({ file: f.id, name: f.name })} />
          </View>
        ))}
      </SectionCard>
      <View style={{ gap: spacing.sm }}>
        <Text family="heading" size="xl">Service requests</Text>
        {data.requests.length ? null : <Text dim>No requests yet.</Text>}
        {data.requests.map((r) => (
          <Pressable key={r.id} disabled={!r.mine} onPress={() => router.push({ pathname: dashboardPath("job/[id]"), params: { id: r.id } })}>
            <Card padding={spacing.md} style={{ gap: spacing.xs }}>
              <Text semibold>{r.reference} · {r.service}</Text>
              <Text size="sm" dim>{r.status_label}{r.due_date ? ` · due ${formatDate(r.due_date)}` : ""}</Text>
              <Text size="sm">{formatMoney(r.amount, "AED")}</Text>
            </Card>
          </Pressable>
        ))}
      </View>
      <View style={{ gap: spacing.sm }}>
        <Text family="heading" size="xl">Your invoices</Text>
        {data.invoices.length ? null : <Text dim>No invoices yet.</Text>}
        {data.invoices.map((i) => <InvoiceRow key={i.id} invoice={i} />)}
      </View>
      {requesting ? <RequestModal data={data} onClose={() => setRequesting(false)} /> : null}
    </ProviderScroll>
  );
}
