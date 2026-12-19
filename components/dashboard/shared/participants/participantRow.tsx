/**
 * components/dashboard/shared/participants/participantRow.tsx
 * One customer or supplier: name, type badges, TRN and email, with Edit and
 * Archive (Restore, for an archived one) when the list says `can_manage`.
 * Archiving only hides the record from the normal list; it can be restored
 * from "Show archived".
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { TextLink } from "@/components/auth/textLink";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useArchiveParticipant,
  useRestoreParticipant,
  type ParticipantListItem,
} from "@/hooks/resources/prod/Participants.r";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import { Can } from "@/components/permissions/can";

export function ParticipantRow({
  item,
}: {
  item: ParticipantListItem;
}) {
  const { spacing } = useTheme();
  const archive = useArchiveParticipant();
  const restore = useRestoreParticipant();
  const path = { params: { path: { participant: item.id } } };
  const busy = archive.isPending || restore.isPending;

  return (
    <Card padding={spacing.md} style={{ gap: spacing.sm }}>
      <View style={{ gap: 2 }}>
        <Text semibold numberOfLines={2}>
          {item.name}
        </Text>
        <Text size="sm" dim>
          TRN {item.trn}
        </Text>
        {item.email ? (
          <Text size="sm" dim numberOfLines={1}>
            {item.email}
          </Text>
        ) : null}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        {item.is_customer ? <Badge label="Customer" tone="primary" /> : null}
        {item.is_supplier ? <Badge label="Supplier" tone="info" /> : null}
        {item.archived ? <Badge label="Archived" tone="warning" /> : null}
      </View>
      <Can permission="participants.manage">
        <View style={{ flexDirection: "row", gap: spacing.lg }}>
          <TextLink
            size="sm"
            disabled={busy}
            onPress={() =>
              router.push({
                pathname: dashboardPath("createParticipant"),
                params: { id: item.id },
              })
            }
          >
            Edit
          </TextLink>
          {item.archived ? (
            <TextLink
              size="sm"
              disabled={busy}
              onPress={() =>
                restore.mutate(path, {
                  onSuccess: (res) => toast.success("Restored", res.message),
                })
              }
            >
              Restore
            </TextLink>
          ) : (
            <TextLink
              size="sm"
              disabled={busy}
              onPress={() =>
                archive.mutate(path, {
                  onSuccess: (res) => toast.success("Archived", res.message),
                })
              }
            >
              Archive
            </TextLink>
          )}
        </View>
      </Can>
    </Card>
  );
}
