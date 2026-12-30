/**
 * components/dashboard/shared/actionRow.tsx
 * A full-width bordered row that does one thing, mostly downloading a file:
 * icon, title (with an optional subtitle and note), an optional badge and the
 * action's icon on the right, which becomes a spinner while it works.
 *
 *   <ActionRow icon="document-text-outline" title="Summary" onPress={…} />
 */
import { Icon, type IconName } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { CONTROL_BORDER, PRESSED_OPACITY, useTheme } from "@/theme";
import React from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

export function ActionRow({
  title,
  subtitle,
  note,
  icon,
  actionIcon = "download-outline",
  badge,
  loading = false,
  onPress,
}: {
  title: string;
  subtitle?: string;
  note?: string | null;
  icon?: IconName;
  actionIcon?: IconName;
  badge?: React.ReactNode;
  loading?: boolean;
  onPress: () => void;
}) {
  const { theme, spacing, radius } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ busy: loading }}
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        padding: spacing.md,
        borderWidth: CONTROL_BORDER,
        borderColor: theme.border,
        borderRadius: radius.md,
        opacity: pressed ? PRESSED_OPACITY : 1,
      })}
    >
      {icon ? <Icon name={icon} size={20} color={theme.textSecondary} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text size="sm" medium>
          {title}
        </Text>
        {subtitle ? (
          <Text size="xs" dim>
            {subtitle}
          </Text>
        ) : null}
        {note ? <Text size="xs">{note}</Text> : null}
      </View>
      {badge}
      {loading ? (
        <ActivityIndicator size="small" color={theme.primary} />
      ) : (
        <Icon name={actionIcon} size={20} color={theme.primary} />
      )}
    </Pressable>
  );
}
