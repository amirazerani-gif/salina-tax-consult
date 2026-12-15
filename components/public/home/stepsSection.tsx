/**
 * components/public/home/stepsSection.tsx
 * "Getting started": the numbered steps to set up an account (copy in
 * content.ts). The home screen scrolls here from the hero link.
 */
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";
import { STEPS, STEPS_INTRO, STEPS_TITLE } from "./content";
import { Section } from "./section";
import { SectionHeading } from "./sectionHeading";

function StepNumber({ n }: { n: number }) {
  const { theme } = useTheme();
  return (
    <View
      style={{
        width: 28,
        height: 28,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: theme.primary,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text size="sm" semibold style={{ color: theme.primary }}>
        {n}
      </Text>
    </View>
  );
}

export function StepsSection() {
  const { spacing } = useTheme();
  return (
    <Section style={{ paddingTop: spacing.xxl, gap: spacing.lg }}>
      <SectionHeading title={STEPS_TITLE} intro={STEPS_INTRO} />
      {STEPS.map((s, i) => (
        <View key={s.title} style={{ flexDirection: "row", gap: spacing.md }}>
          <StepNumber n={i + 1} />
          <View style={{ flex: 1, gap: spacing.xs }}>
            <Text semibold>{s.title}</Text>
            <Text dim>{s.body}</Text>
          </View>
        </View>
      ))}
    </Section>
  );
}
