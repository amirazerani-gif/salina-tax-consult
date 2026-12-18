/**
 * components/dashboard/owner/invoices/invoiceFilters.tsx
 * The search box and the three filter dropdowns (document type, status,
 * sending status). The option lists come from GET /meta, so a new status on
 * the backend shows up without an app change. "Clear filters" appears while
 * any filter is set.
 *
 * It is controlled: the screen owns `search` and `filters`.
 */
import { TextLink } from "@/components/auth/textLink";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { Input } from "@/components/ui/input";
import { useMeta } from "@/hooks/resources/prod/Meta.r";
import type { InvoiceFilters } from "@/hooks/resources/prod/owner/Invoices.r";
import { useTheme } from "@/theme";
import React from "react";
import { ScrollView, View } from "react-native";

/** "not_sent" → "Not sent" (the sending filters arrive as bare codes). */
export const humanize = (code: string) => {
  const s = code.replace(/[_-]+/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
};

type Option = { value: string; label: string };

function FilterDropdown({
  anyLabel,
  options,
  value,
  onChange,
}: {
  anyLabel: string;
  options: Option[];
  value?: string;
  onChange: (value?: string) => void;
}) {
  const selected = options.find((o) => o.value === value);
  return (
    <Dropdown size="sm" label={selected?.label ?? anyLabel} panelWidth={220}>
      <DropdownItem label={anyLabel} selected={!value} onPress={() => onChange()} />
      {options.map((o) => (
        <DropdownItem
          key={o.value}
          label={o.label}
          selected={o.value === value}
          onPress={() => onChange(o.value)}
        />
      ))}
    </Dropdown>
  );
}

export function InvoiceFilterBar({
  search,
  onSearchChange,
  filters,
  onFiltersChange,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  filters: Omit<InvoiceFilters, "q">;
  onFiltersChange: (next: Omit<InvoiceFilters, "q">) => void;
}) {
  const { spacing } = useTheme();
  const { data: meta } = useMeta();
  const active = !!(filters.type || filters.status || filters.sending);

  return (
    <View style={{ gap: spacing.md }}>
      <Input
        placeholder="Search number or customer"
        leftIcon="search-outline"
        size="lg"
        value={search}
        onChangeText={onSearchChange}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ gap: spacing.sm, alignItems: "center" }}
      >
        <FilterDropdown
          anyLabel="All documents"
          options={meta?.document_types ?? []}
          value={filters.type}
          onChange={(type) => onFiltersChange({ ...filters, type })}
        />
        <FilterDropdown
          anyLabel="Any status"
          options={meta?.invoice_statuses ?? []}
          value={filters.status}
          onChange={(status) => onFiltersChange({ ...filters, status })}
        />
        <FilterDropdown
          anyLabel="Any sending status"
          options={(meta?.invoice_sending_filters ?? []).map((v) => ({
            value: v,
            label: humanize(v),
          }))}
          value={filters.sending}
          onChange={(sending) => onFiltersChange({ ...filters, sending })}
        />
        {active ? (
          <TextLink size="sm" onPress={() => onFiltersChange({})}>
            Clear filters
          </TextLink>
        ) : null}
      </ScrollView>
    </View>
  );
}
