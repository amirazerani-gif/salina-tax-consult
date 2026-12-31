/**
 * The registration by status: the reason from the team, the documents sent, the
 * details, and the resubmit form when allowed. Used by the Registration screen
 * and by the waiting screen of providers who are not approved.
 */
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useDownloadRegistrationDocument, useProviderOptions, useRemoveRegistrationDocument, type Registration } from "@/hooks/resources/prod/Provider.r";
import { formatDate } from "@/lib/format";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";
import { ResubmitForm } from "./resubmitForm";

const STATUS = {
  pending: ["warning", "Our team is reviewing your registration. There is nothing to do for now."],
  info_requested: ["warning", "The team asked for changes. Update your registration below and resubmit it."],
  approved: ["success", "Your registration is approved. You can see the marketplace and accept jobs."],
  rejected: ["error", "Your registration was not approved."],
  suspended: ["error", "Your provider account is suspended."],
} as const;

export function RegistrationView({ registration }: { registration: Registration }) {
  const { theme, spacing } = useTheme();
  const { data: options } = useProviderOptions();
  const download = useDownloadRegistrationDocument();
  const remove = useRemoveRegistrationDocument();
  const [removing, setRemoving] = useState<{ id: string; name: string } | null>(null);
  const [tone, explanation] = STATUS[registration.status];
  const f = registration.fields;
  const label = (map: Record<string, string> | undefined, key: string) => map?.[key] ?? key;

  return (
    <View style={{ gap: spacing.md }}>
      <SectionCard title="Status" description={`Submitted ${formatDate(registration.submitted_at)}`}>
        <View style={{ flexDirection: "row" }}>
          <Badge label={registration.status_label} tone={tone} />
        </View>
        <Text size="sm">{explanation}</Text>
        {registration.status_reason ? <Text size="sm" semibold>{registration.status_reason}</Text> : null}
      </SectionCard>
      <SectionCard title="Documents you sent">
        {registration.documents.map((d) => (
          <View key={d.id} style={{ gap: spacing.xs }}>
            <Text size="sm" semibold numberOfLines={1} ellipsizeMode="middle">{d.name}</Text>
            <Text size="xs" dim>{label(options?.document_kinds, d.kind)}{d.verified ? " · Verified" : ""}</Text>
            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              <Button title="Download" size="sm" variant="outline" fullWidth={false} onPress={() => download.mutate({ id: d.id, name: d.name })} />
              {d.removable ? (
                <Button title="Remove" size="sm" variant="ghost" fullWidth={false} labelColor={theme.error} onPress={() => setRemoving(d)} />
              ) : null}
            </View>
          </View>
        ))}
      </SectionCard>
      {registration.can_resubmit ? (
        <ResubmitForm registration={registration} />
      ) : (
        <SectionCard title="Details you registered">
          <InfoRow label="Business name" value={f.business_name} />
          <InfoRow label="Location" value={[f.emirate, f.country].filter(Boolean).join(", ")} />
          <InfoRow label="Years of experience" value={f.years_experience} />
          <InfoRow label="Company TRN" value={f.company_trn} />
          <InfoRow label="Qualifications" value={f.qualifications} />
          <InfoRow label="Tax and accounting experience" value={f.vat_experience} />
          <Text size="xs" dim>Services</Text>
          <Text size="sm">{f.service_categories.map((c) => label(options?.categories, c)).join(", ")}</Text>
        </SectionCard>
      )}
      <ConfirmModal
        visible={!!removing}
        title="Remove this document?"
        message={removing?.name ?? ""}
        confirmLabel="Remove"
        destructive
        loading={remove.isPending}
        onClose={() => setRemoving(null)}
        onConfirm={() => removing && remove.mutate({ params: { path: { document: removing.id } } }, { onSuccess: () => setRemoving(null) })}
      />
    </View>
  );
}
