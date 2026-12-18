/**
 * components/dashboard/owner/billing/periodSelect.tsx
 * Picks the month whose counted documents are listed: the current month and
 * the eleven before it, as "December 2026" (the value is "YYYY-MM", which is
 * what the billing endpoints take).
 */
import { Select } from "@/components/ui/select";
import React, { useMemo } from "react";

const MONTHS = 12;

/** "YYYY-MM" of the current month. */
export function currentPeriod(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function PeriodSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (period: string) => void;
}) {
  const options = useMemo(() => {
    const now = new Date();
    return Array.from({ length: MONTHS }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      return {
        value: currentPeriod(d),
        label: d.toLocaleDateString("en-GB", { month: "long", year: "numeric" }),
      };
    });
  }, []);

  return (
    <Select
      size="sm"
      value={value}
      options={options}
      onChange={(v) => v && onChange(v)}
    />
  );
}
