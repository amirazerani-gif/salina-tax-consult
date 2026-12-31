/** New invoice, or editing a draft. An issued invoice gets a number and can't be changed. */
import { isApiError } from "@/api/errors";
import { FormError } from "@/components/auth/formError";
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DateField } from "@/components/ui/dateField";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import { useSaveInvoice, type InvoiceBody, type ProviderInvoice, type useInvoiceOptions } from "@/hooks/resources/prod/ProviderInvoices.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React, { useState } from "react";
import { View } from "react-native";

type Options = NonNullable<ReturnType<typeof useInvoiceOptions>["data"]>;
type Item = { key: number; description: string; quantity: string; price: string; vat: string };
const blank = (key: number, vat: string): Item => ({ key, description: "", quantity: "1", price: "", vat });

export function InvoiceForm({ options, invoice, customer }: { options: Options; invoice?: ProviderInvoice; customer?: string }) {
  const { theme, spacing } = useTheme();
  const save = useSaveInvoice();
  const customers = options.customers.filter((c) => c.active);
  const [link, setLink] = useState(invoice?.customer_link_id ?? customer ?? customers[0]?.link_id ?? "");
  const entities = customers.find((c) => c.link_id === link)?.entities ?? [];
  const [entity, setEntity] = useState(invoice?.legal_entity_id ?? "");
  const [issueDate, setIssueDate] = useState<string | null>(invoice?.issue_date ?? options.today);
  const [dueDate, setDueDate] = useState<string | null>(invoice?.due_date ?? null);
  const [notes, setNotes] = useState(invoice?.notes ?? "");
  const [online, setOnline] = useState(invoice?.online_payment ?? false);
  const [items, setItems] = useState<Item[]>(
    () => invoice?.items.map((i, key) => ({ key, description: i.description, quantity: String(Number(i.quantity)), price: i.unit_price, vat: String(Number(i.vat_rate)) })) ??
      [blank(0, options.vat_rates[options.vat_rates.length - 1] ?? "0")],
  );
  const errors = isApiError(save.error) ? save.error.fieldErrors : {};
  const patch = (key: number, value: Partial<Item>) => setItems((all) => all.map((i) => (i.key === key ? { ...i, ...value } : i)));
  const net = items.reduce((s, i) => s + Number(i.quantity) * Number(i.price), 0);
  const vat = items.reduce((s, i) => s + (Number(i.quantity) * Number(i.price) * Number(i.vat)) / 100, 0);
  const ready = !!link && items.every((i) => i.description.trim() && Number(i.quantity) > 0 && i.price !== "");

  const submit = (issue: boolean) => {
    const body: InvoiceBody = {
      customer_link_id: link,
      // The first company is preselected on screen.
      legal_entity_id: entity || entities[0]?.id || null,
      issue_date: issueDate,
      due_date: dueDate,
      notes: notes.trim() || null,
      online_payment: online,
      issue,
      items: items.map((i) => ({ description: i.description.trim(), quantity: Number(i.quantity), unit_price: Number(i.price), vat_rate: i.vat as "0" | "5" })),
    };
    save.mutate(
      { id: invoice?.id, body },
      {
        onSuccess: (res) => {
          toast.success((res as { message?: string }).message ?? (issue ? "Invoice issued" : "Draft saved"));
          router.replace({ pathname: dashboardPath("invoice/[id]"), params: { id: res.data.id } });
        },
      },
    );
  };

  return (
    <View style={{ gap: spacing.md }}>
      <SectionCard title="Details" description="Your customer only sees the invoice once you issue it.">
        <Select label="Customer" value={link} options={customers.map((c) => ({ value: c.link_id, label: c.name }))} onChange={(v) => { if (v) { setLink(v); setEntity(""); } }} error={errors.customer_link_id} />
        <Select label="Bill to company" value={entity || entities[0]?.id} options={entities.map((e) => ({ value: e.id, label: e.name }))} onChange={(v) => setEntity(v ?? "")} error={errors.legal_entity_id} />
        <DateField label="Invoice date" value={issueDate} onChange={setIssueDate} error={errors.issue_date} />
        <DateField label="Due date (30 days if left empty)" value={dueDate} onChange={setDueDate} clearable error={errors.due_date} />
      </SectionCard>
      <SectionCard title="Items">
        {items.map((i, index) => (
          <Card key={i.key} padding={spacing.sm} style={{ gap: spacing.sm }}>
            <Input label="Description" placeholder="e.g. Bookkeeping, March 2027" value={i.description} onChangeText={(v) => patch(i.key, { description: v })} error={errors[`items.${index}.description`]} />
            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              <View style={{ flex: 1 }}>
                <Input label="Qty" keyboardType="decimal-pad" value={i.quantity} onChangeText={(v) => patch(i.key, { quantity: v })} error={errors[`items.${index}.quantity`]} />
              </View>
              <View style={{ flex: 1 }}>
                <Input label="Unit price" keyboardType="decimal-pad" placeholder="0.00" value={i.price} onChangeText={(v) => patch(i.key, { price: v })} error={errors[`items.${index}.unit_price`]} />
              </View>
            </View>
            <Select label="VAT" value={i.vat} options={options.vat_rates.map((r) => ({ value: r, label: `${r}%` }))} onChange={(v) => v && patch(i.key, { vat: v })} />
            {items.length > 1 ? (
              <Button title="Remove item" variant="ghost" size="sm" labelColor={theme.error} onPress={() => setItems((all) => all.filter((x) => x.key !== i.key))} />
            ) : null}
          </Card>
        ))}
        <Button title="Add item" leftIcon="add" variant="outline" onPress={() => setItems((all) => [...all, blank(Math.max(...all.map((i) => i.key)) + 1, all[all.length - 1].vat)])} />
        <InfoRow label="Subtotal" value={formatMoney(net, "AED")} />
        <InfoRow label="VAT" value={formatMoney(vat, "AED")} />
        <InfoRow label="Total" value={formatMoney(net + vat, "AED")} bold />
      </SectionCard>
      <TextArea label="Notes (shown on the invoice: payment details, terms)" value={notes} onChangeText={setNotes} />
      {options.can_collect_online ? <Checkbox label="Let the customer pay online" checked={online} onChange={setOnline} /> : null}
      <FormError message={save.error ? save.error.message ?? null : null} />
      <Button title="Issue and send" disabled={!ready || save.isPending} onPress={() => submit(true)} />
      <Button title="Save draft" variant="outline" disabled={!ready || save.isPending} onPress={() => submit(false)} />
      <Button title="Cancel" variant="ghost" onPress={() => router.back()} />
    </View>
  );
}
