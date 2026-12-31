/** The steps at a glance: a dot per step joined by a line. Pressing one opens its step. */
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { Pressable, View } from "react-native";

export function StepTimeline({
  steps,
  current,
  onSelect,
}: {
  steps: { key: string; label: string; done: boolean }[];
  current?: string;
  onSelect: (key: string) => void;
}) {
  const { theme, spacing } = useTheme();
  const line = (done: boolean) => ({
    flex: 1,
    height: 2,
    backgroundColor: done ? theme.success : theme.border,
  });

  return (
    <Card
      padding={spacing.sm}
      style={{ flexDirection: "row", alignSelf: "stretch", paddingHorizontal: spacing.lg }}
    >
      {steps.map((s, i) => {
        const first = i === 0;
        const last = i === steps.length - 1;
        const active = s.key === current;
        const color = s.done
          ? theme.success
          : active
            ? theme.primary
            : theme.textSecondary;

        return (
          <Pressable
            key={s.key}
            accessibilityRole="button"
            accessibilityLabel={`Step ${i + 1}: ${s.label}, ${s.done ? "done" : active ? "current" : "to do"}`}
            onPress={() => onSelect(s.key)}
            style={{
              flex: first || last ? 0.5 : 1,
              alignItems: first ? "flex-start" : last ? "flex-end" : "center",
              gap: spacing.xs,
              paddingVertical: spacing.xs,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                alignSelf: "stretch",
              }}
            >
              {!first && <View style={line(!!steps[i - 1]?.done)} />}
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  borderWidth: 2,
                  borderColor: color,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {s.done ? (
                  <Icon name="checkmark" size={14} color={color} />
                ) : (
                  <Text size="xs" semibold style={{ color }}>
                    {i + 1}
                  </Text>
                )}
              </View>
              {!last && <View style={line(s.done)} />}
            </View>
            <Text
              size="xs"
              semibold={active}
              numberOfLines={1}
              style={{ color }}
            >
              {s.label}
            </Text>
          </Pressable>
        );
      })}
    </Card>
  );
}
