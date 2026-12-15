/**
 * components/public/home/featuresSection.tsx
 * "What it does": one titled paragraph per capability (copy in content.ts).
 */
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";
import { FEATURES, FEATURES_TITLE } from "./content";
import { Section } from "./section";
import { SectionHeading } from "./sectionHeading";

export function FeaturesSection() {
  const { spacing } = useTheme();
  return (
    <Section style={{ paddingTop: spacing.xxl, gap: spacing.lg }}>
      <SectionHeading title={FEATURES_TITLE} />
      {FEATURES.map((f) => (
        <View key={f.title} style={{ gap: spacing.xs }}>
          <Text family="heading" size="lg" semibold>
            {f.title}
          </Text>
          <Text dim>{f.body}</Text>
        </View>
      ))}
    </Section>
  );
}
