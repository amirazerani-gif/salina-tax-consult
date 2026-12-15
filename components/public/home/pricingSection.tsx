/**
 * components/public/home/pricingSection.tsx
 * The plan comparison table on a white band (plans and figures in
 * content.ts). Each plan column ends with a link to the register screen.
 */
import { TextLink } from "@/components/auth/textLink";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import {
  PLANS,
  PRICING_CTA,
  PRICING_INTRO,
  PRICING_NOTE,
  PRICING_ROWS,
  PRICING_TITLE,
} from "./content";
import { Section } from "./section";
import { SectionHeading } from "./sectionHeading";

const COLUMN = { width: 92 } as const;

export function PricingSection() {
  const { theme, spacing } = useTheme();
  const rowLine = { borderTopWidth: 1, borderTopColor: theme.border };

  return (
    <View
      style={{
        marginTop: spacing.xxl,
        paddingVertical: spacing.xl,
        backgroundColor: theme.surface,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: theme.border,
      }}
    >
      <Section style={{ gap: spacing.md }}>
        <SectionHeading title={PRICING_TITLE} intro={PRICING_INTRO} />

        <View>
          <View style={{ flexDirection: "row", paddingBottom: spacing.sm }}>
            <View style={{ flex: 1 }} />
            {PLANS.map((p) => (
              <Text key={p} semibold style={COLUMN}>
                {p}
              </Text>
            ))}
          </View>

          {PRICING_ROWS.map((row) => (
            <View
              key={row.label}
              style={[
                {
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: spacing.sm + 2,
                },
                rowLine,
              ]}
            >
              <Text size="sm" dim style={{ flex: 1 }}>
                {row.label}
              </Text>
              {row.values.map((v, i) => (
                <Text key={i} size="sm" medium style={COLUMN}>
                  {v}
                </Text>
              ))}
            </View>
          ))}

          <View
            style={[
              { flexDirection: "row", paddingTop: spacing.sm + 2 },
              rowLine,
            ]}
          >
            <View style={{ flex: 1 }} />
            {PLANS.map((p) => (
              <View key={p} style={COLUMN}>
                <TextLink
                  size="sm"
                  onPress={() => router.push("/(auth)/register")}
                >
                  {PRICING_CTA}
                </TextLink>
              </View>
            ))}
          </View>
        </View>

        <Text size="sm" dim>
          {PRICING_NOTE}
        </Text>
      </Section>
    </View>
  );
}
