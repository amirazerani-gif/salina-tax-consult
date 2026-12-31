/** My services: the provider's own services and prices; add, edit and remove. */
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ServiceForm } from "@/components/dashboard/provider/services/serviceForm";
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useProviderServices, useRemoveService, type ProviderService } from "@/hooks/resources/prod/Provider.r";
import { toast } from "@/components/ui/toast";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

function priceLine(s: ProviderService) {
  if (s.einvoice) {
    return [
      `Setup ${formatMoney(s.price, "AED")}`,
      s.monthly_amount ? `${formatMoney(s.monthly_amount, "AED")} / month` : null,
      s.yearly_amount ? `${formatMoney(s.yearly_amount, "AED")} / year` : null,
    ].filter(Boolean).join(" · ");
  }
  return s.packages.length
    ? s.packages.map((p) => `${p.name} ${formatMoney(p.price, "AED")}`).join(" · ")
    : formatMoney(s.price, "AED");
}

export default function ServicesScreen() {
  const { theme, spacing } = useTheme();
  const query = useProviderServices();
  const remove = useRemoveService();
  // undefined: closed. null: adding.
  const [editing, setEditing] = useState<ProviderService | null | undefined>(undefined);
  const [removing, setRemoving] = useState<ProviderService | null>(null);

  if (query.isPending) return <ScreenLoading />;
  if (!query.data) {
    return <ScreenError message="We couldn't load your services" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }
  const { data: services, meta } = query.data;

  return (
    <ProviderScroll query={query}>
      <ScreenHeader
        title="My services"
        description="Your own services and prices. Only the customers you invited see them."
        action={<Button title="Add a service" leftIcon="add" fullWidth={false} onPress={() => setEditing(null)} />}
      />
      {meta.customers === 0 ? (
        <Card padding={spacing.md}>
          <Text size="sm" dim>You have no linked customers yet, so nobody sees these services for now.</Text>
        </Card>
      ) : null}
      <View style={{ gap: spacing.sm }}>
        {services.length ? null : (
          <Text dim>No services yet. Add one, such as a quarterly VAT return or e-invoicing setup, with your own price.</Text>
        )}
        {services.map((s) => (
          <Card key={s.id} padding={spacing.md} style={{ gap: spacing.sm }}>
            <View>
              <Text semibold>{s.name}</Text>
              <Text size="xs" dim>{s.kind}</Text>
            </View>
            <Text size="sm">{priceLine(s)}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <Badge label={s.is_active ? "Shown to customers" : "Hidden"} tone={s.is_active ? "success" : "warning"} />
              <Text size="xs" dim>About {s.turnaround_days} days</Text>
            </View>
            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              <Button title="Edit" size="sm" variant="outline" fullWidth={false} onPress={() => setEditing(s)} />
              <Button title="Remove" size="sm" variant="ghost" fullWidth={false} labelColor={theme.error} onPress={() => setRemoving(s)} />
            </View>
          </Card>
        ))}
      </View>
      {editing !== undefined ? (
        <ServiceForm service={editing} kinds={meta.kinds} onClose={() => setEditing(undefined)} />
      ) : null}
      <ConfirmModal
        visible={!!removing}
        title={`Remove ${removing?.name ?? "this service"}?`}
        message="Requests already made keep their copy."
        confirmLabel="Remove"
        destructive
        loading={remove.isPending}
        onClose={() => setRemoving(null)}
        onConfirm={() =>
          removing &&
          remove.mutate(
            { params: { path: { service: removing.id } } },
            { onSuccess: () => { setRemoving(null); toast.success("Service removed"); } },
          )
        }
      />
    </ProviderScroll>
  );
}
