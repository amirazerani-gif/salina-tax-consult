/** My customers: those who accepted, and the invitations sent. */
import { InviteModal } from "@/components/dashboard/provider/customers/inviteModal";
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { useCancelInvitation, useCustomers, useResendInvitation } from "@/hooks/resources/prod/ProviderCustomers.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatBytes, formatDate } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, View } from "react-native";

export default function CustomersScreen() {
  const { theme, spacing } = useTheme();
  const query = useCustomers();
  const resend = useResendInvitation();
  const cancel = useCancelInvitation();
  const [inviting, setInviting] = useState(false);
  const [cancelling, setCancelling] = useState<{ id: string; email: string } | null>(null);

  if (query.isPending) return <ScreenLoading />;
  if (!query.data) {
    return <ScreenError message="We couldn't load your customers" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }
  const { data, meta } = query.data;

  return (
    <ProviderScroll query={query}>
      <ScreenHeader
        title="My customers"
        description="Customers you invited. You can request services for them, and they see your business name."
        action={meta.can_invite ? <Button title="Invite a customer" leftIcon="person-add-outline" fullWidth={false} onPress={() => setInviting(true)} /> : undefined}
      />
      <View style={{ gap: spacing.sm }}>
        <Text family="heading" size="xl">Customers</Text>
        {data.customers.length ? null : <Text dim>No customers yet. Invite one: they register from the link in the email and appear here.</Text>}
        {data.customers.map((c) => (
          <Pressable key={c.id} accessibilityRole="button" onPress={() => router.push({ pathname: dashboardPath("customer/[id]"), params: { id: c.id } })}>
            <Card padding={spacing.md} style={{ gap: spacing.xs }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.sm }}>
                <Text semibold style={{ flex: 1 }}>{c.name}</Text>
                <Badge label={c.status === "active" ? "Active" : "Ended"} tone={c.status === "active" ? "success" : "warning"} />
              </View>
              <Text size="sm" dim>{c.contact} · {c.email}</Text>
              <Text size="xs" dim>Since {formatDate(c.started_at)} · {c.requests} requests · {formatBytes(c.storage.used)} of {formatBytes(c.storage.allowance)}</Text>
            </Card>
          </Pressable>
        ))}
      </View>
      {data.invitations.length ? (
        <View style={{ gap: spacing.sm }}>
          <Text family="heading" size="xl">Invitations</Text>
          {data.invitations.map((i) => (
            <Card key={i.id} padding={spacing.md} style={{ gap: spacing.xs }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.sm }}>
                <Text semibold style={{ flex: 1 }}>{i.name}</Text>
                <Badge label={i.status_label} tone={i.status === "accepted" ? "success" : i.status === "pending" ? "primary" : "warning"} />
              </View>
              <Text size="xs" dim>{[i.email, i.company_name].filter(Boolean).join(" · ")}</Text>
              <Text size="xs" dim>
                Sent {formatDate(i.sent_at)}{i.send_count > 1 ? ` · ${i.send_count} times` : ""}
                {i.status === "pending" ? ` · expires ${formatDate(i.expires_at)}` : ""}
              </Text>
              {i.status === "pending" || i.status === "expired" ? (
                <View style={{ flexDirection: "row", gap: spacing.sm }}>
                  <Button title="Resend" size="sm" variant="outline" fullWidth={false} loading={resend.isPending && resend.variables?.params.path.invitation === i.id} onPress={() => resend.mutate({ params: { path: { invitation: i.id } } }, { onSuccess: (r) => toast.success(r.message ?? "Sent") })} />
                  <Button title="Cancel" size="sm" variant="ghost" fullWidth={false} labelColor={theme.error} onPress={() => setCancelling(i)} />
                </View>
              ) : null}
            </Card>
          ))}
        </View>
      ) : null}
      {inviting ? <InviteModal countries={meta.countries} defaultCountry={meta.default_country} onClose={() => setInviting(false)} /> : null}
      <ConfirmModal
        visible={!!cancelling}
        title="Cancel this invitation?"
        message={`The link sent to ${cancelling?.email ?? ""} stops working.`}
        confirmLabel="Cancel invitation"
        destructive
        loading={cancel.isPending}
        onClose={() => setCancelling(null)}
        onConfirm={() => cancelling && cancel.mutate({ params: { path: { invitation: cancelling.id } } }, { onSuccess: () => setCancelling(null) })}
      />
    </ProviderScroll>
  );
}
