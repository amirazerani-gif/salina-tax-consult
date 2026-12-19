/**
 * components/dashboard/shared/legalEntities/legalEntityRow.tsx
 * One legal entity: legal name (and trade name), a "Default" badge, TRN,
 * emirate and the ASP appointment status, with Edit when the list says
 * `can_manage`.
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { TextLink } from "@/components/auth/textLink";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { LegalEntityListItem } from "@/hooks/resources/prod/LegalEntities.r";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import { aspStatus } from "./content";
import { Can } from "@/components/permissions/can";

export function LegalEntityRow({
  item,
}: {
  item: LegalEntityListItem;
}) {
  const { spacing } = useTheme();
  const asp = aspStatus(item.asp);
  return (
    <Card padding={spacing.md} style={{ gap: spacing.sm }}>
      <View style={{ gap: 2 }}>
        <Text semibold>{item.legal_name}</Text>
        {item.trade_name ? (
          <Text size="sm" dim>
            {item.trade_name}
          </Text>
        ) : null}
        <Text size="sm" dim>
          TRN {item.trn} · {item.emirate}
        </Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        {item.is_default ? <Badge label="Default" tone="primary" /> : null}
        <Badge label={`ASP: ${asp.label}`} tone={asp.tone} />
      </View>
      <Can permission="legal-entities.manage">
        <View style={{ flexDirection: "row" }}>
          <TextLink
            size="sm"
            onPress={() =>
              router.push({
                pathname: dashboardPath("createLegalEntity"),
                params: { id: item.id },
              })
            }
          >
            Edit
          </TextLink>
        </View>
      </Can>
    </Card>
  );
}
