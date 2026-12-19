/**
 * screens/dashboard/shared/ReceivedScreen.tsx
 * The received tab: invoices your suppliers sent you through your
 * e-invoicing provider, newest first, with search (supplier, number, TRN)
 * and a New / Reviewed filter. Pages in as you scroll; pull down to refresh.
 * Pressing a row opens the document (receivedDetails/[id]).
 */
import { ReceivedEmpty } from "@/components/dashboard/shared/received/receivedEmpty";
import { ReceivedFilters } from "@/components/dashboard/shared/received/receivedFilters";
import { ReceivedRow } from "@/components/dashboard/shared/received/receivedRow";
import { PagedList } from "@/components/dashboard/shared/pagedList";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { useDebouncedValue } from "@/hooks/core/useDebouncedValue";
import { useReceivedDocuments } from "@/hooks/resources/prod/Received.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export default function ReceivedScreen() {
  const { spacing } = useTheme();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string | undefined>();
  const q = useDebouncedValue(search.trim(), 400);
  const query = useReceivedDocuments({ q, status });

  return (
    <PagedList
      query={query}
      items={query.data?.items ?? []}
      keyExtractor={(item) => item.id}
      renderItem={(item) => <ReceivedRow item={item} />}
      header={
        <View style={{ gap: spacing.sm }}>
          <ScreenHeader
            title="Received invoices"
            description="E-invoices your suppliers sent you, received through your e-invoicing provider."
          />
          <ReceivedFilters
            search={search}
            onSearchChange={setSearch}
            status={status}
            onStatusChange={setStatus}
          />
        </View>
      }
      emptyMessage="Nothing received yet."
      errorMessage="We couldn't load your received invoices. Pull down to try again."
      empty={
        <ReceivedEmpty
          receivingReady={query.data?.receivingReady ?? false}
          filtered={!!(q || status)}
        />
      }
    />
  );
}
