/**
 * Add or edit a service (no `service` means add). The kind decides the fields:
 * e-invoicing has a setup fee with monthly / yearly plans, others a price and
 * optional packages.
 */
import { isApiError } from "@/api/errors";
import { FormError } from "@/components/auth/formError";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import { useSaveService, type ProviderService, type ServiceBody } from "@/hooks/resources/prod/Provider.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { ScrollView, View } from "react-native";

type Package = { key: number; name: string; price: string; days: string; description: string };
type Kind = { id: string; name: string; einvoice: boolean };
const str = (v: unknown) => (v == null ? "" : String(v));
const money = (v: string) => (v.trim() ? Number(v) : null);

export function ServiceForm({ service, kinds, onClose }: {
  service: ProviderService | null;
  kinds: Kind[];
  onClose: () => void;
}) {
  const { theme, spacing } = useTheme();
  const save = useSaveService();
  const [kindId, setKindId] = useState(service?.kind_id ?? kinds[0]?.id ?? "");
  const [name, setName] = useState(service?.name ?? "");
  const [description, setDescription] = useState(service?.description ?? "");
  const [features, setFeatures] = useState(service?.features.join("\n") ?? "");
  const [price, setPrice] = useState(str(service?.price));
  const [monthly, setMonthly] = useState(str(service?.monthly_amount));
  const [yearly, setYearly] = useState(str(service?.yearly_amount));
  const [days, setDays] = useState(str(service?.turnaround_days ?? 5));
  const [active, setActive] = useState(service?.is_active ?? true);
  const [packages, setPackages] = useState<Package[]>(
    () => service?.packages.map((p, i) => ({ key: i, name: p.name, price: str(p.price), days: str(p.turnaround_days), description: p.description ?? "" })) ?? [],
  );
  const einvoice = !!kinds.find((k) => k.id === kindId)?.einvoice;
  const errors = isApiError(save.error) ? save.error.fieldErrors : {};
  const patch = (key: number, value: Partial<Package>) =>
    setPackages((all) => all.map((p) => (p.key === key ? { ...p, ...value } : p)));

  const ready =
    !!name.trim() && price !== "" && Number(days) > 0 &&
    (einvoice ? !!monthly || !!yearly : packages.every((p) => p.name.trim() && p.price !== ""));

  const submit = () => {
    const body: ServiceBody = {
      kind_id: kindId as ServiceBody["kind_id"],
      name: name.trim(),
      description: description.trim() || null,
      features: features.split("\n").map((f) => f.trim()).filter(Boolean),
      price: Number(price),
      turnaround_days: Number(days),
      is_active: active,
      sort_order: service?.sort_order ?? null,
      monthly_amount: einvoice ? money(monthly) : null,
      yearly_amount: einvoice ? money(yearly) : null,
      // Packages are replaced as a whole.
      packages: einvoice ? [] : packages.map((p) => ({ name: p.name.trim(), price: Number(p.price), turnaround_days: money(p.days), description: p.description.trim() || null })),
    };
    save.mutate(
      { id: service?.id, body },
      { onSuccess: () => { toast.success(service ? "Service updated" : "Service added"); onClose(); } },
    );
  };

  return (
    <Modal variant="fullscreen" visible onClose={onClose} title={service ? "Edit service" : "Add a service"}>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xl }}>
        <Text size="sm" dim>Your customers see the name, description and prices exactly as you write them.</Text>
        <Select label="Kind of service" value={kindId} options={kinds.map((k) => ({ value: k.id, label: k.name }))} onChange={(v) => v && setKindId(v)} error={errors.kind_id} />
        <Text size="xs" dim>
          {einvoice ? "Monthly or yearly plans, FTA login after payment, then your TrustBill keys." : "The customer gives the VAT period."}
        </Text>
        <Input label="Name" placeholder="e.g. Quarterly VAT return" value={name} onChangeText={setName} error={errors.name} />
        <TextArea label="Description (optional)" value={description} onChangeText={setDescription} />
        <TextArea label="What is included (one per line, optional)" value={features} onChangeText={setFeatures} />
        <Input label={einvoice ? "Setup fee (AED)" : "Price (AED)"} value={price} onChangeText={setPrice} keyboardType="decimal-pad" error={errors.price} />
        {einvoice ? (
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Input label="Monthly (AED)" value={monthly} onChangeText={setMonthly} keyboardType="decimal-pad" error={errors.monthly_amount} />
            </View>
            <View style={{ flex: 1 }}>
              <Input label="Yearly (AED)" value={yearly} onChangeText={setYearly} keyboardType="decimal-pad" error={errors.yearly_amount} />
            </View>
          </View>
        ) : null}
        <Input label="Delivery (days)" value={days} onChangeText={setDays} keyboardType="number-pad" error={errors.turnaround_days} />
        {!einvoice ? (
          <>
            <Text semibold>Packages (optional)</Text>
            <Text size="xs" dim>For example Standard and Extended. The customer picks one; without packages they pay the price above.</Text>
            {packages.map((p) => (
              <Card key={p.key} padding={spacing.sm} style={{ gap: spacing.sm }}>
                <Input placeholder="Name" value={p.name} onChangeText={(v) => patch(p.key, { name: v })} />
                <View style={{ flexDirection: "row", gap: spacing.sm }}>
                  <View style={{ flex: 1 }}>
                    <Input placeholder="AED" value={p.price} onChangeText={(v) => patch(p.key, { price: v })} keyboardType="decimal-pad" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Input placeholder="Days" value={p.days} onChangeText={(v) => patch(p.key, { days: v })} keyboardType="number-pad" />
                  </View>
                </View>
                <Input placeholder="Short description (optional)" value={p.description} onChangeText={(v) => patch(p.key, { description: v })} />
                <Button title="Remove package" variant="ghost" size="sm" labelColor={theme.error} onPress={() => setPackages((all) => all.filter((x) => x.key !== p.key))} />
              </Card>
            ))}
            <Button title="Add package" leftIcon="add" variant="outline" onPress={() => setPackages((all) => [...all, { key: Math.max(-1, ...all.map((p) => p.key)) + 1, name: "", price: "", days: "", description: "" }])} />
          </>
        ) : null}
        <Checkbox label="Show to my customers" checked={active} onChange={setActive} />
        <FormError message={save.error ? Object.values(errors)[0] ?? save.error.message : null} />
        <Button title="Save" disabled={!ready} loading={save.isPending} onPress={submit} />
        <Button title="Cancel" variant="outline" onPress={onClose} />
      </ScrollView>
    </Modal>
  );
}
