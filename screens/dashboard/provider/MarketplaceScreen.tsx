/** Open jobs: fixed-price ones to accept and ones that collect offers. */
import { MarketRow } from "@/components/dashboard/provider/marketplace/marketRow";
import { PagedList } from "@/components/dashboard/shared/pagedList";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { Select } from "@/components/ui/select";
import { useMarketplace, type MarketFilters } from "@/hooks/resources/prod/Provider.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

const DUE = [
  { value: "7", label: "Within 7 days" },
  { value: "14", label: "Within 14 days" },
  { value: "30", label: "Within 30 days" },
];
const SORT = [
  { value: "due", label: "Deadline, soonest first" },
  { value: "newest", label: "Newest first" },
  { value: "earning", label: "Highest earning" },
];

export default function MarketplaceScreen() {
  const { spacing } = useTheme();
  const [filters, setFilters] = useState<MarketFilters>({ sort: "due" });
  const query = useMarketplace(filters);
  const set = (key: keyof MarketFilters) => (v: string | null) =>
    setFilters((f) => ({ ...f, [key]: v ?? undefined }));

  return (
    <PagedList
      query={query}
      items={query.data?.items ?? []}
      keyExtractor={(j) => j.id}
      renderItem={(job) => <MarketRow job={job} />}
      header={
        <View style={{ gap: spacing.sm }}>
          <ScreenHeader
            title="Marketplace"
            description="Open jobs you can accept or send an offer for. The first approved provider to accept a fixed-price job gets it."
          />
          <Select label="Service" clearable placeholder="All services" value={filters.service} options={query.data?.services ?? []} onChange={set("service")} />
          <Select label="Deadline" clearable placeholder="Any deadline" value={filters.due} options={DUE} onChange={set("due")} />
          <Select label="Sort by" value={filters.sort} options={SORT} onChange={set("sort")} />
        </View>
      }
      emptyMessage="No open jobs right now."
      errorMessage="We couldn't load the marketplace. Pull down to try again."
    />
  );
}
