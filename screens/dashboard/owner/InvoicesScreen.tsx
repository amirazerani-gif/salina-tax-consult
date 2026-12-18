/**
 * screens/dashboard/owner/InvoicesScreen.tsx
 * The invoices tab: every invoice and credit note, newest first, with search
 * and filters (document type, status, sending status). The list pages in as
 * you scroll (useInvoices, infinite query); pull down to refresh.
 *
 * It can be opened pre-filtered through route params (`status`, `sending`,
 * `type`), which is how the dashboard's "Review" buttons work. The values are
 * checked against GET /meta first; an unknown value is ignored.
 */
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { InvoiceFilterBar } from "@/components/dashboard/owner/invoices/invoiceFilters";
import { InvoiceRow } from "@/components/dashboard/owner/invoices/invoiceRow";
import { InvoicesHeader } from "@/components/dashboard/owner/invoices/invoicesHeader";
import { Text } from "@/components/ui/text";
import { useDebouncedValue } from "@/hooks/core/useDebouncedValue";
import { useMeta } from "@/hooks/resources/prod/Meta.r";
import { useInvoices, type InvoiceFilters } from "@/hooks/resources/prod/owner/Invoices.r";
import { useTheme } from "@/theme";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function InvoicesScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    status?: string;
    sending?: string;
    type?: string;
  }>();
  const { data: meta } = useMeta();

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Omit<InvoiceFilters, "q">>({});
  const q = useDebouncedValue(search.trim(), 400);

  // Apply filters handed over by another screen, once /meta can validate them.
  useEffect(() => {
    if (!meta || !(params.status || params.sending || params.type)) return;
    setSearch("");
    setFilters({
      status: meta.invoice_statuses.some((s) => s.value === params.status)
        ? params.status
        : undefined,
      sending: meta.invoice_sending_filters.includes(params.sending ?? "")
        ? params.sending
        : undefined,
      type: meta.document_types.some((t) => t.value === params.type)
        ? params.type
        : undefined,
    });
  }, [meta, params.status, params.sending, params.type]);

  const {
    data,
    isPending,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInvoices({ ...filters, q });

  const header = (
    <View style={{ gap: spacing.sm, paddingBottom: spacing.md }}>
      <InvoicesHeader canCreate={data?.canCreate ?? true} />
      <InvoiceFilterBar
        search={search}
        onSearchChange={setSearch}
        filters={filters}
        onFiltersChange={setFilters}
      />
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: spacing.md,
        paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
        gap: spacing.sm,
        maxWidth: 720,
        width: "100%",
        alignSelf: "center",
      }}
      data={data?.items ?? []}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <InvoiceRow item={item} />}
      ListHeaderComponent={header}
      keyboardShouldPersistTaps="handled"
      onEndReachedThreshold={0.4}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
      }}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching && !isFetchingNextPage}
          onRefresh={() => void refetch()}
          tintColor={theme.primary}
        />
      }
      ListEmptyComponent={
        isPending ? (
          <ActivityIndicator
            color={theme.primary}
            style={{ marginTop: spacing.xl }}
          />
        ) : (
          <Text dim style={{ textAlign: "center", marginTop: spacing.xl }}>
            {isError
              ? "We couldn't load your documents. Pull down to try again."
              : q || filters.type || filters.status || filters.sending
                ? "No documents match these filters."
                : "No documents yet."}
          </Text>
        )
      }
      ListFooterComponent={
        isFetchingNextPage ? (
          <ActivityIndicator
            color={theme.primary}
            style={{ marginVertical: spacing.md }}
          />
        ) : undefined
      }
    />
  );
}
