/**
 * components/dashboard/shared/filterDropdown.tsx
 * A compact dropdown for a list filter: shows the chosen option (or the
 * "any" label), and picking "any" clears it.
 *
 *   <FilterDropdown
 *     anyLabel="All types"
 *     options={[{ value: "customer", label: "Customers" }, …]}
 *     value={type}
 *     onChange={setType}          // undefined = cleared
 *   />
 */
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import React from "react";

export type FilterOption = { value: string; label: string };

export function FilterDropdown({
  anyLabel,
  options,
  value,
  onChange,
}: {
  anyLabel: string;
  options: FilterOption[];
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
