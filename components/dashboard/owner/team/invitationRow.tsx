/**
 * components/dashboard/owner/team/invitationRow.tsx
 * A pending invitation: the invited email, the role it carries, when it
 * expires and (for the owner) a Revoke link that asks for confirmation.
 */
import { TextLink } from "@/components/auth/textLink";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { TeamInvitation } from "@/hooks/resources/prod/owner/Team.r";
import { formatDate } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function InvitationRow({
  invitation,
  canManage,
  onRevoke,
}: {
  invitation: TeamInvitation;
  canManage: boolean;
  onRevoke: (invitation: TeamInvitation) => void;
}) {
  const { spacing } = useTheme();
  return (
    <Card padding={spacing.md} style={{ gap: spacing.xs }}>
      <Text semibold numberOfLines={1}>
        {invitation.email}
      </Text>
      <Text size="sm" dim>
        {invitation.role_label} · expires {formatDate(invitation.expires_at)}
      </Text>
      {canManage ? (
        <View style={{ flexDirection: "row" }}>
          <TextLink size="sm" onPress={() => onRevoke(invitation)}>
            Revoke
          </TextLink>
        </View>
      ) : null}
    </Card>
  );
}
