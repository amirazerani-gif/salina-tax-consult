/**
 * components/dashboard/shared/legalEntities/aspNotice.tsx
 * The information card explaining the ASP appointment, above the list. It
 * names the partner once the backend sends it (`meta.partner`).
 */
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";
import { ASP_NOTICE } from "./content";

export function AspNotice({ partner }: { partner: string | null }) {
  const { theme, spacing } = useTheme();
  return (
    <Card
      padding={spacing.md}
      style={{
        flexDirection: "row",
        gap: spacing.md,
        borderLeftWidth: 3,
        borderLeftColor: theme.secondary,
      }}
    >
      <Icon name="information-circle-outline" size={20} color={theme.secondary} />
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text semibold>{ASP_NOTICE.title}</Text>
        <Text size="sm">{ASP_NOTICE.body}</Text>
        <Text size="sm" dim>
          {partner ? ASP_NOTICE.withPartner(partner) : ASP_NOTICE.noPartner}
        </Text>
      </View>
    </Card>
  );
}
