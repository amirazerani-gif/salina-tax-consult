/**
 * components/dashboard/shared/screenHeader.tsx
 * The top of an owner screen: a serif title, a one-line description and an
 * optional action (usually an "Add" button) under them.
 *
 *   <ScreenHeader title="Team" description="Who can access…" />
 *   <ScreenHeader title="…" description="…" action={<Button … />} />
 */
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function ScreenHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md, marginBottom: spacing.sm }}>
      <View style={{ gap: spacing.xs }}>
        <Text family="heading" size="xxl" accessibilityRole="header">
          {title}
        </Text>
        {description ? (
          <Text size="sm" dim>
            {description}
          </Text>
        ) : null}
      </View>
      {action ? <View style={{ flexDirection: "row" }}>{action}</View> : null}
    </View>
  );
}
