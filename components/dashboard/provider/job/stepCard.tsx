/**
 * One numbered step of a job. The whole header opens and closes it. The body
 * stays mounted while closed, so what was typed is kept.
 */
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { PRESSED_OPACITY, useTheme } from "@/theme";
import React from "react";
import { Pressable, View } from "react-native";

export function StepCard({ number, title, hint, done, current, open, onToggle, children }: {
  number: number;
  title: string;
  hint: string;
  done: boolean;
  current: boolean;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const { theme, spacing } = useTheme();
  const color = done ? theme.success : current ? theme.primary : theme.textSecondary;
  return (
    <Card padding={0} style={current ? { borderColor: theme.primary } : undefined}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.md,
          padding: spacing.md,
          opacity: pressed ? PRESSED_OPACITY : 1,
        })}
      >
        <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: color, alignItems: "center", justifyContent: "center" }}>
          {done ? <Icon name="checkmark" size={16} color={color} /> : <Text size="sm" semibold style={{ color }}>{number}</Text>}
        </View>
        <View style={{ flex: 1 }}>
          <Text semibold>{title}</Text>
          <Text size="xs" dim>{done ? "Done" : hint}</Text>
        </View>
        <Icon name={open ? "chevron-up" : "chevron-down"} size={22} color={theme.textSecondary} />
      </Pressable>
      <View style={{ display: open ? "flex" : "none", gap: spacing.md, padding: spacing.md, paddingTop: 0 }}>
        {children}
      </View>
    </Card>
  );
}
