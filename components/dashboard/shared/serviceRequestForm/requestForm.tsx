/**
 * components/dashboard/shared/serviceRequestForm/requestForm.tsx
 * The request form for a service. Professional VAT service: package, VAT
 * period, filing frequency, company, business activity, TRN, emirate,
 * invoice count and requirements, with the documents to have ready, the
 * total and how to pay. Service priced by offers: company, what it does,
 * invoices a month, accounting system and anything else; "Ask for offers".
 * Submitting opens the request workspace. A 422 lands on its field.
 */
import { FormError } from "@/components/auth/formError";
import { createDateField } from "@/components/dashboard/shared/dateFormField";
import { createFormFields, setServerErrors } from "@/components/dashboard/shared/formFields";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { serviceKind } from "@/components/dashboard/shared/services/serviceKind";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useCreateServiceRequest,
  type ServiceDetail,
} from "@/hooks/resources/prod/Services.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import React, { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { View } from "react-native";
import {
  professionalSchema,
  quoteSchema,
  requestDefaults,
  toRequestBody,
  type RequestValues,
} from "./schema";

const F = createFormFields<RequestValues>();
const D = createDateField<RequestValues>();

type Options = {
  legal_entities: { id: string; name: string }[];
  emirates: string[];
  filing_frequencies: string[];
  payment_instructions: string;
};

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ");

export function RequestForm({ service, options }: { service: ServiceDetail; options: Options }) {
  const { spacing } = useTheme();
  const quote = serviceKind(service) === "quote";
  const form = useForm<RequestValues>({
    resolver: zodResolver(quote ? quoteSchema : professionalSchema) as never,
    defaultValues: requestDefaults(),
  });
  const create = useCreateServiceRequest();
  const [formError, setFormError] = useState<string | null>(null);
  const packageId = form.watch("package_id");
  const chosen = service.packages.find((p) => p.id === packageId);

  const submit = form.handleSubmit((values) => {
    setFormError(null);
    create.mutate(
      {
        params: { path: { service: service.id } },
        body: toRequestBody(values, quote),
      },
      {
        onSuccess: (res) => {
          toast.success(res.message ?? "Request sent");
          router.replace({
            pathname: dashboardPath("serviceRequest/[id]"),
            params: { id: res.data.id },
          } as never);
        },
        onError: (e) => setFormError(setServerErrors(form, e)),
      },
    );
  });

  return (
    <FormProvider {...form}>
      <View style={{ gap: spacing.md }}>
        <SectionCard title={quote ? "Tell us about your company" : "Your request"} description={service.description}>
          <View style={{ gap: spacing.md }}>
            {!quote ? (
              <F.Select
                name="package_id"
                label="Package"
                placeholder="Choose a package"
                options={service.packages.map((p) => ({
                  value: p.id,
                  label: `${p.name} · ${formatMoney(p.price, "AED")} · up to ${p.max_invoices} invoices`,
                }))}
              />
            ) : null}
            {!quote ? (
              <>
                <D name="period_start" label="VAT period from" />
                <D name="period_end" label="VAT period to" />
                <F.Select
                  name="filing_frequency"
                  label="Filing frequency"
                  placeholder="Choose"
                  options={options.filing_frequencies.map((f) => ({ value: f, label: label(f) }))}
                />
              </>
            ) : null}
            <F.Select
              name="legal_entity_id"
              label="Company (legal entity)"
              placeholder="Choose"
              options={options.legal_entities.map((e) => ({ value: e.id, label: e.name }))}
            />
            <F.TextArea
              name="business_activity"
              label={quote ? "What does the company do?" : "Business activity"}
            />
            {!quote ? (
              <>
                <F.Select
                  name="emirate"
                  label="Emirate"
                  placeholder="Choose"
                  options={options.emirates.map((e) => ({ value: e, label: e }))}
                />
                <F.Input name="trn" label="TRN (optional)" keyboardType="number-pad" />
              </>
            ) : null}
            <F.Input
              name="invoice_count"
              label={quote ? "Sales invoices per month (optional)" : "Number of invoices (optional)"}
              keyboardType="number-pad"
            />
            {quote ? (
              <F.Input name="accounting_system" label="Accounting system (optional)" />
            ) : null}
            <F.TextArea
              name="requirements"
              label={quote ? "Anything else we should know? (optional)" : "Requirements (optional)"}
            />
          </View>
        </SectionCard>

        {!quote && service.required_documents.length > 0 ? (
          <SectionCard title="Documents to have ready" description="You upload them after the request is submitted.">
            {service.required_documents.map((d) => (
              <Text key={d} size="sm">
                • {d}
              </Text>
            ))}
          </SectionCard>
        ) : null}

        {!quote ? (
          <SectionCard title="Total">
            <Text family="heading" size="xl">
              {chosen ? formatMoney(chosen.price, "AED") : "Choose a package"}
            </Text>
            {options.payment_instructions ? (
              <Text size="sm" dim>
                {options.payment_instructions}
              </Text>
            ) : null}
          </SectionCard>
        ) : service.instructions ? (
          <Text size="sm" dim>
            {service.instructions}
          </Text>
        ) : null}

        <FormError message={formError} />
        <Button
          title={quote ? "Ask for offers" : "Submit request"}
          loading={create.isPending}
          onPress={submit}
        />
      </View>
    </FormProvider>
  );
}
