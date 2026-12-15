/**
 * components/public/home/invoiceSection.tsx
 * A static sample tax invoice, so visitors see what the product produces.
 * The figures are fixed example data from content.ts.
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";
import { INVOICE_PREVIEW as P } from "./content";
import { Section } from "./section";

export function InvoiceSection() {
  const { theme, spacing } = useTheme();

  const divider = <View style={{ height: 1, backgroundColor: theme.border }} />;
  const party = (x: typeof P.from) => (
    <View style={{ flex: 1, gap: 2 }}>
      <Text size="xs" dim>
        {x.label}
      </Text>
      {x.lines.map((line, i) => (
        <Text key={line} size="sm" weight={i === 0 ? "semibold" : "regular"}>
          {line}
        </Text>
      ))}
    </View>
  );

  return (
    <Section style={{ paddingTop: spacing.xl }}>
      <Card
        padding={spacing.lg}
        style={{ gap: spacing.md }}
        accessibilityLabel="Example of a tax invoice"
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <View>
            <Text family="heading" size="lg" semibold>
              {P.title}
            </Text>
            <Text size="sm" dim>
              {P.titleAr}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text size="xs" dim>
              {P.number}
            </Text>
            <Text size="xs" dim>
              {P.date}
            </Text>
          </View>
        </View>

        {divider}
        <View style={{ flexDirection: "row", gap: spacing.md }}>
          {party(P.from)}
          {party(P.to)}
        </View>
        {divider}

        {P.items.map((it) => (
          <View
            key={it.label}
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text size="sm" style={{ flex: 1 }}>
              {it.label}
            </Text>
            <Text size="sm">{it.amount}</Text>
          </View>
        ))}

        {divider}
        {P.totals.map((t) => (
          <View
            key={t.label}
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text size="sm" dim>
              {t.label}
            </Text>
            <Text size="sm" dim>
              {t.value}
            </Text>
          </View>
        ))}
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text semibold>{P.total.label}</Text>
          <Text semibold>{P.total.value}</Text>
        </View>
      </Card>
    </Section>
  );
}
