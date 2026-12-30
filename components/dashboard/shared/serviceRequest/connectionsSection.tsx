/**
 * components/dashboard/shared/serviceRequest/connectionsSection.tsx
 * "E-invoicing connection": the live and the sandbox connection set up for
 * the company, each with its status, TRN, who submits (the team or your own
 * keys) and when it was verified. Shown once there is one.
 */
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import type { ServiceRequest } from "@/hooks/resources/prod/Services.r";
import { formatDate } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function ConnectionsSection({ request }: { request: ServiceRequest }) {
  const { theme, spacing } = useTheme();
  const c = request.connections;
  if (!c) return null;
  const items = [c.live, c.sandbox].flatMap((x) => (x ? [x] : []));
  if (items.length === 0) return null;

  return (
    <SectionCard title="E-invoicing connection">
      {items.map((x) => (
        <View
          key={x.mode_label}
          style={{
            gap: 2,
            paddingTop: spacing.sm,
            borderTopWidth: 1,
            borderTopColor: theme.border,
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text size="sm" semibold>
              {x.mode_label} · {x.name}
            </Text>
            <Badge label={x.status_label} tone={x.status === "active" ? "success" : "neutral"} />
          </View>
          <Text size="xs" dim>
            TRN {x.trn} · {x.own_keys ? "Your own keys" : "Managed by the team"}
            {x.verified_at ? ` · Verified ${formatDate(x.verified_at)}` : ""}
          </Text>
        </View>
      ))}
    </SectionCard>
  );
}
