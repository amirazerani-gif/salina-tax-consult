/**
 * components/dashboard/shared/serviceRequest/detailsSection.tsx
 * "Request details" (price, payment, company and what was asked for, then
 * "What you will receive") and "Progress", the timeline, as on the web.
 */
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Text } from "@/components/ui/text";
import type { ServiceRequest } from "@/hooks/resources/prod/Services.r";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function DetailsSection({ request }: { request: ServiceRequest }) {
  const { theme, spacing } = useTheme();
  const info = request.business_info;
  const rule = { paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: theme.border };
  const paidAt = request.order?.status === "paid" ? request.order.paid_at : null;

  return (
    <>
      <SectionCard title="Request details">
        <InfoRow label="Price" value={formatMoney(request.amount, "AED")} bold />
        <InfoRow label="Payment" value={paidAt ? `Paid ${formatDate(paidAt)}` : null} />
        <InfoRow label="Requested" value={formatDate(request.created_at)} />
        <InfoRow label="VAT period" value={request.quote ? null : request.period} />
        <InfoRow label="Company" value={request.legal_entity?.name} />
        <InfoRow label="Business activity" value={info.business_activity} />
        <InfoRow label="Accounting system" value={info.accounting_system} />
        <InfoRow label="TRN" value={info.trn || request.legal_entity?.trn} />
        <InfoRow label="Emirate" value={info.emirate} />
        <InfoRow label="Filing frequency" value={info.filing_frequency} />
        <InfoRow label="Invoices (about)" value={request.invoice_count} />
        {request.requirements ? (
          <View style={rule}>
            <Text size="sm">{request.requirements}</Text>
          </View>
        ) : null}
        {request.expected.length > 0 ? (
          <View style={[rule, { gap: spacing.xs }]}>
            <Text size="sm" semibold>
              What you will receive
            </Text>
            {request.expected.map((e) => (
              <Text key={e} size="sm" dim>
                • {e}
              </Text>
            ))}
          </View>
        ) : null}
      </SectionCard>

      {request.timeline.length > 0 ? (
        <SectionCard title="Progress">
          {request.timeline.map((t, i) => (
            <View key={`${t.label}-${i}`}>
              <Text size="sm" semibold>
                {t.label}
              </Text>
              <Text size="xs" dim>
                {formatDateTime(t.at)}
              </Text>
            </View>
          ))}
        </SectionCard>
      ) : null}
    </>
  );
}
