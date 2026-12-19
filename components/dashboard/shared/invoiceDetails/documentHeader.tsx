/**
 * components/dashboard/shared/invoiceDetails/documentHeader.tsx
 * The title block of a document: "Tax invoice INV-000002" (or "(draft)" while
 * it has no number), its status badges, on a credit note the link to the
 * invoice it credits and, on an invoice, links to the credit notes made from it.
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { TextLink } from "@/components/auth/textLink";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import type { Invoice } from "@/hooks/resources/prod/Invoices.r";
import { statusTone } from "@/lib/invoiceStatus";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";

export function DocumentHeader({ invoice }: { invoice: Invoice }) {
  const { spacing } = useTheme();
  const original = invoice.original_invoice;

  return (
    <View style={{ gap: spacing.sm }}>
      <Text family="heading" size="xxl" accessibilityRole="header">
        {invoice.document_type_label} {invoice.invoice_number ?? "(draft)"}
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        <Badge
          label={invoice.status_label}
          tone={statusTone(invoice.status, invoice.status_label)}
        />
        {invoice.transmission_label ? (
          <Badge
            label={invoice.transmission_label}
            tone={statusTone(invoice.transmission_status, invoice.transmission_label)}
          />
        ) : null}
      </View>
      {original ? (
        <View style={{ flexDirection: "row", gap: spacing.xs, flexWrap: "wrap" }}>
          <Text size="sm" dim>
            Credits invoice
          </Text>
          <TextLink
            size="sm"
            onPress={() =>
              router.push({
                pathname: dashboardPath("invoiceDetails/[id]"),
                params: { id: original.id },
              })
            }
          >
            {original.invoice_number}
          </TextLink>
        </View>
      ) : null}
      {invoice.credit_notes.length > 0 ? (
        <View style={{ flexDirection: "row", gap: spacing.xs, flexWrap: "wrap" }}>
          <Text size="sm" dim>
            Credit notes
          </Text>
          {invoice.credit_notes.map((note) => (
            <TextLink
              key={note.id}
              size="sm"
              onPress={() =>
                router.push({
                  pathname: dashboardPath("invoiceDetails/[id]"),
                  params: { id: note.id },
                })
              }
            >
              {note.invoice_number ?? "Draft"}
            </TextLink>
          ))}
        </View>
      ) : null}
    </View>
  );
}
