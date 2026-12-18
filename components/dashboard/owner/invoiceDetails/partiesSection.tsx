/**
 * components/dashboard/owner/invoiceDetails/partiesSection.tsx
 * The seller and the customer of a document as two cards: name, TRN, the
 * customer's Peppol ID when it has one, and the address.
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { InvoiceDetail } from "@/hooks/resources/prod/owner/Invoices.r";
import { useTheme } from "@/theme";
import React from "react";

type Parties = InvoiceDetail["parties"];

const address = (p: {
  address_line: string | null;
  city: string | null;
  emirate: string;
  country: string;
}) => [p.address_line, p.city, p.emirate, p.country].filter(Boolean).join(", ");

export function PartiesSection({ parties }: { parties: Parties }) {
  const { spacing } = useTheme();
  const { seller, buyer } = parties;

  return (
    <>
      <Card padding={spacing.lg} style={{ gap: spacing.xs }}>
        <Text semibold style={{ marginBottom: spacing.xs }}>
          Seller
        </Text>
        <Text size="sm">{seller.legal_name}</Text>
        <Text size="sm" dim>
          TRN {seller.trn}
        </Text>
        <Text size="sm" dim>
          {address(seller)}
        </Text>
      </Card>

      <Card padding={spacing.lg} style={{ gap: spacing.xs }}>
        <Text semibold style={{ marginBottom: spacing.xs }}>
          Customer
        </Text>
        <Text size="sm">{buyer.legal_name ?? buyer.name}</Text>
        <Text size="sm" dim>
          TRN {buyer.trn}
        </Text>
        {buyer.peppol_participant_id ? (
          <Text size="sm" dim>
            Peppol {buyer.peppol_participant_id}
          </Text>
        ) : null}
        <Text size="sm" dim>
          {address(buyer)}
        </Text>
      </Card>
    </>
  );
}
