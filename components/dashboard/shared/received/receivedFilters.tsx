/**
 * components/dashboard/shared/received/receivedFilters.tsx
 * The search box (supplier, number or TRN) and the status filter (all, new,
 * reviewed) above the received list. Controlled: the screen owns the values.
 */
import { FilterDropdown } from "@/components/dashboard/shared/filterDropdown";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

const STATUSES = [
  { value: "new", label: "New" },
  { value: "reviewed", label: "Reviewed" },
];

export function ReceivedFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  status?: string;
  onStatusChange: (value?: string) => void;
}) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <Input
        placeholder="Search supplier, number or TRN"
        leftIcon="search-outline"
        size="lg"
        value={search}
        onChangeText={onSearchChange}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      <View style={{ flexDirection: "row" }}>
        <FilterDropdown
          anyLabel="All"
          options={STATUSES}
          value={status}
          onChange={onStatusChange}
        />
      </View>
    </View>
  );
}
