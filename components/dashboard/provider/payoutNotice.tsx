/** "Add your bank details": the dashboard and earnings notice; opens the provider profile. */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { dashboardPath } from "@/lib/dashboardPath";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, type StyleProp, type ViewStyle } from "react-native";

export function PayoutNotice({ style }: { style?: StyleProp<ViewStyle> }) {
  const { theme, spacing } = useTheme();
  return (
    <Pressable style={style} accessibilityRole="button" onPress={() => router.push(dashboardPath("providerProfile"))}>
      <Card padding={spacing.md} bg={`${theme.warning}1F`} style={{ gap: spacing.xs }}>
        <Text size="sm">We cannot pay you until you add your bank details.</Text>
        <Text size="sm" semibold style={{ color: theme.primary }}>Add payout details</Text>
      </Card>
    </Pressable>
  );
}
