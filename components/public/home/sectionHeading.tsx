/**
 * components/public/home/sectionHeading.tsx
 * The title of a home section in the heading (serif) family, with an optional
 * intro line under it. Built from the app's <Text>, so size, color and
 * scaling follow the theme.
 *
 *   <SectionHeading title="Getting started" intro="Have your VAT number…" />
 */
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function SectionHeading({
  title,
  intro,
}: {
  title: string;
  intro?: string;
}) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <Text family="heading" size="xl" accessibilityRole="header">
        {title}
      </Text>
      {intro ? <Text dim>{intro}</Text> : null}
    </View>
  );
}
