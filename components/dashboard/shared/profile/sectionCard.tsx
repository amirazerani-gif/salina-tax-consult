/**
 * components/dashboard/shared/profile/sectionCard.tsx
 * The frame of each settings section: a serif title, a one-line description
 * and the section's content in a card.
 *
 *   <SectionCard title="Update password" description="Ensure your account…">
 *     …fields
 *   </SectionCard>
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const { spacing } = useTheme();
  return (
    <Card padding={spacing.md} style={{ gap: spacing.md }}>
      <View style={{ gap: 2 }}>
        <Text family="heading" size="xl" accessibilityRole="header">
          {title}
        </Text>
        {description ? (
          <Text size="sm" dim>
            {description}
          </Text>
        ) : null}
      </View>
      {children}
    </Card>
  );
}
