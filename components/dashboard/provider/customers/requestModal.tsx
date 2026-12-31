/** "Request a service" for a customer, with your price; they pay it to start the job. */
import { isApiError } from "@/api/errors";
import { FormError } from "@/components/auth/formError";
import { FormModal } from "@/components/dashboard/provider/formModal";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/dateField";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import { useRequestForCustomer, type CustomerDetail } from "@/hooks/resources/prod/ProviderCustomers.r";
import React, { useState } from "react";

export function RequestModal({ data, onClose }: { data: CustomerDetail; onClose: () => void }) {
  const request = useRequestForCustomer();
  const [serviceId, setServiceId] = useState(data.services[0]?.id ?? "");
  const [entity, setEntity] = useState(data.customer.legal_entities[0]?.id ?? "");
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [v, setV] = useState<Record<string, string>>({ days: "5" });
  const service = data.services.find((s) => s.id === serviceId);
  const errors = isApiError(request.error) ? request.error.fieldErrors : {};
  const bind = (key: string) => ({
    value: v[key] ?? "",
    onChangeText: (t: string) => setV((s) => ({ ...s, [key]: t })),
    error: errors[key],
  });
  const ready =
    !!service && !!v.amount && Number(v.days) > 0 &&
    (!service.periodic || (!!from && !!to)) && (!service.plans || !!v.monthly || !!v.yearly);

  return (
    <FormModal title="Request a service" onClose={onClose}>
      <Select label="Service" value={serviceId} options={data.services.map((s) => ({ value: s.id, label: s.name }))} onChange={(s) => s && setServiceId(s)} error={errors.service_id} />
      <Select label="Company" value={entity} options={data.customer.legal_entities.map((e) => ({ value: e.id, label: e.name }))} onChange={(e) => setEntity(e ?? "")} error={errors.legal_entity_id} />
      {service?.periodic ? (
        <>
          <DateField label="Period from" value={from} onChange={setFrom} error={errors.period_start} />
          <DateField label="Period to" value={to} onChange={setTo} error={errors.period_end} />
        </>
      ) : null}
      <Input label={service?.plans ? "Setup fee (AED)" : "Price (AED)"} keyboardType="decimal-pad" {...bind("amount")} />
      {service?.plans ? (
        <>
          <Input label="Monthly (AED)" keyboardType="decimal-pad" {...bind("monthly")} error={errors.monthly_amount} />
          <Input label="Yearly (AED)" keyboardType="decimal-pad" {...bind("yearly")} error={errors.yearly_amount} />
        </>
      ) : null}
      <Input label="Ready in (days after payment)" keyboardType="number-pad" {...bind("days")} />
      <TextArea label="Requirements (optional)" {...bind("requirements")} />
      <TextArea label="Note to the customer (optional)" {...bind("note")} />
      <FormError message={request.error ? request.error.message ?? null : null} />
      <Button
        title="Send request"
        disabled={!ready}
        loading={request.isPending}
        onPress={() =>
          request.mutate(
            {
              params: { path: { customer: data.customer.id } },
              body: {
                service_id: serviceId,
                legal_entity_id: entity || null,
                period_start: service?.periodic ? from : null,
                period_end: service?.periodic ? to : null,
                amount: Number(v.amount),
                days: Number(v.days),
                monthly_amount: service?.plans && v.monthly ? Number(v.monthly) : null,
                yearly_amount: service?.plans && v.yearly ? Number(v.yearly) : null,
                requirements: v.requirements || null,
                note: v.note || null,
              },
            },
            { onSuccess: (res) => { toast.success(res.message ?? "Request sent"); onClose(); } },
          )
        }
      />
    </FormModal>
  );
}
