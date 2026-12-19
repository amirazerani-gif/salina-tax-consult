/**
 * components/dashboard/shared/participants/participantFilters.tsx
 * The search box (name, TRN or email), the type filter (all, customers,
 * suppliers) and the "Show archived" switch above the customers & suppliers
 * list. Controlled: the screen owns the values.
 */
import { FilterDropdown } from "@/components/dashboard/shared/filterDropdown";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

const TYPES = [
  { value: "customer", label: "Customers" },
  { value: "supplier", label: "Suppliers" },
];

export function ParticipantFilters({
  search,
  onSearchChange,
  type,
  onTypeChange,
  archived,
  onArchivedChange,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  type?: string;
  onTypeChange: (value?: string) => void;
  archived: boolean;
  onArchivedChange: (value: boolean) => void;
}) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <Input
        placeholder="Search name, TRN or email"
        leftIcon="search-outline"
        size="lg"
        value={search}
        onChangeText={onSearchChange}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      <View
        style={{ flexDirection: "row", alignItems: "center", gap: spacing.lg }}
      >
        <FilterDropdown
          anyLabel="All types"
          options={TYPES}
          value={type}
          onChange={onTypeChange}
        />
        <Checkbox
          size="sm"
          label="Show archived"
          checked={archived}
          onChange={onArchivedChange}
        />
      </View>
    </View>
  );
}
