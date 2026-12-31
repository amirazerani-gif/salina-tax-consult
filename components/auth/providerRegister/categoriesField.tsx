/** "Services you offer" as checkboxes, grouped like the website. */
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

const GROUPS: [string, (key: string) => boolean][] = [
  ["VAT", (k) => k.startsWith("vat_")],
  ["Corporate Tax", (k) => k.startsWith("ct_")],
  ["E-invoicing", (k) => k.startsWith("einvoice_")],
  ["Consultancy and accounting", (k) => !/^(vat|ct|einvoice)_/.test(k)],
];

export function CategoriesField({ options, value, onChange, error }: {
  options: Record<string, string>;
  value: string[];
  onChange: React.Dispatch<React.SetStateAction<string[]>>;
  error?: string;
}) {
  const { theme, spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <Text semibold>Services you offer</Text>
      {GROUPS.map(([title, has]) => (
        <Card key={title} padding={spacing.md} style={{ gap: spacing.sm }}>
          <Text size="xs" semibold dim>{title}</Text>
          {Object.entries(options).filter(([k]) => has(k)).map(([key, label]) => (
            <Checkbox
              key={key}
              label={label}
              checked={value.includes(key)}
              onChange={(on) => onChange((c) => (on ? [...c, key] : c.filter((k) => k !== key)))}
            />
          ))}
        </Card>
      ))}
      {error ? <Text size="xs" style={{ color: theme.error }}>{error}</Text> : null}
    </View>
  );
}
