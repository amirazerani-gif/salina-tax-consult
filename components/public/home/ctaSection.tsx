/**
 * components/public/home/ctaSection.tsx
 * The closing call to action: a teal card with the register button, and the
 * copyright line right under it. It is the last thing on the page.
 */
import { COMPANY_NAME } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { CTA } from "./content";
import { Section } from "./section";

export function CtaSection() {
  const { theme, spacing } = useTheme();
  return (
    <Section style={{ paddingTop: spacing.xxl, gap: spacing.lg }}>
      <Card
        bg={theme.primary}
        bordered={false}
        padding={spacing.lg}
        style={{ gap: spacing.lg }}
      >
        <Text family="heading" size="xl" inverse accessibilityRole="header">
          {CTA.title}
        </Text>
        <Button
          title={CTA.button}
          size="lg"
          variant="outline"
          labelColor="#FFFFFF"
          style={{ borderColor: "#FFFFFF" }}
          onPress={() => router.push("/(auth)/register")}
        />
      </Card>

      <Text size="xs" dim style={{ textAlign: "center" }}>
        © {new Date().getFullYear()} {COMPANY_NAME}
      </Text>
    </Section>
  );
}
