/**
 * components/dashboard/owner/auditLog/auditRow.tsx
 * One audit entry, collapsed to its event ("invoice.reopened"), who made the
 * change and when. Pressing it opens the details: the record that changed,
 * each changed field as `old → new`, and the IP address.
 */
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import type { AuditEntry } from "@/hooks/resources/prod/owner/AuditLog.r";
import { formatDateTime } from "@/lib/format";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { Pressable, View } from "react-native";

const show = (v: unknown) => (v === null || v === undefined ? "null" : JSON.stringify(v));

/** Every field present in either side, as "field: old → new". */
function changes(entry: AuditEntry) {
  const oldV = (entry.old_values ?? {}) as Record<string, unknown>;
  const newV = (entry.new_values ?? {}) as Record<string, unknown>;
  return Array.from(new Set([...Object.keys(oldV), ...Object.keys(newV)])).map(
    (key) => `${key}: ${show(oldV[key])} → ${show(newV[key])}`,
  );
}

export function AuditRow({ entry }: { entry: AuditEntry }) {
  const { theme, spacing } = useTheme();
  const [open, setOpen] = useState(false);
  const list = changes(entry);

  return (
    <Pressable
      onPress={() => setOpen((o) => !o)}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
    >
      <Card padding={spacing.md} style={{ gap: spacing.sm }}>
        <View
          style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text size="sm" semibold>
              {entry.event}
            </Text>
            <Text size="xs" dim>
              {entry.user?.name ?? "System"} · {formatDateTime(entry.created_at)}
            </Text>
          </View>
          <Icon
            name={open ? "chevron-up" : "chevron-down"}
            size={18}
            color={theme.textSecondary}
          />
        </View>
        {open ? (
          <View
            style={{
              gap: spacing.xs,
              paddingTop: spacing.sm,
              borderTopWidth: 1,
              borderTopColor: theme.border,
            }}
          >
            <Text size="xs" dim>
              Record
            </Text>
            <Text size="sm" selectable>
              {entry.subject}
            </Text>
            {list.length > 0 ? (
              <>
                <Text size="xs" dim style={{ marginTop: spacing.xs }}>
                  Changes
                </Text>
                {list.map((line) => (
                  <Text key={line} size="xs" selectable>
                    {line}
                  </Text>
                ))}
              </>
            ) : null}
            <Text size="xs" dim style={{ marginTop: spacing.xs }}>
              IP {entry.ip_address}
            </Text>
          </View>
        ) : null}
      </Card>
    </Pressable>
  );
}
