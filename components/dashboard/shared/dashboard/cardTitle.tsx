/**
 * components/dashboard/shared/dashboard/cardTitle.tsx
 * The title block of a dashboard card: a serif title with an optional
 * subtitle under it and an optional element on the right (a link or badge).
 * Built from the app's <Text>.
 *
 *   <CardTitle title="Where your documents are" subtitle="From draft to…" />
 *   <CardTitle title="Recent documents" right={<TextLink>View all</TextLink>} />
 */
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function CardTitle({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  const { spacing } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: spacing.md,
      }}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text family="heading" size="lg" semibold accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text size="sm" dim>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}
