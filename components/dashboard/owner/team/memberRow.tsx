/**
 * components/dashboard/owner/team/memberRow.tsx
 * One member: name (and "(you)"), email, whether two-factor sign-in is on,
 * and their role. The owner of the organization (`is_owner` on the team)
 * can change another member's role with the select and remove them; the
 * current user's own row and every row for a non-owner stay read-only.
 * Removing asks for confirmation (the screen's ConfirmModal), so the row
 * only reports `onRemove`.
 */
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { TextLink } from "@/components/auth/textLink";
import {
  useUpdateMemberRole,
  type Team,
  type TeamMember, type Role } from "@/hooks/resources/prod/owner/Team.r";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function MemberRow({
  member,
  roles,
  canManage,
  onRemove,
}: {
  member: TeamMember;
  roles: Team["roles"];
  canManage: boolean;
  onRemove: (member: TeamMember) => void;
}) {
  const { theme, spacing } = useTheme();
  const update = useUpdateMemberRole();
  const editable = canManage && !member.is_you;

  return (
    <Card padding={spacing.md} style={{ gap: spacing.sm }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: spacing.md,
        }}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text semibold>
            {member.name}
            {member.is_you ? (
              <Text dim> (you)</Text>
            ) : null}
          </Text>
          <Text size="sm" dim numberOfLines={1}>
            {member.email}
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          <Icon
            name={member.two_factor_enabled ? "shield-checkmark-outline" : "shield-outline"}
            size={18}
            color={member.two_factor_enabled ? theme.success : theme.secondary}
          />
          <Text size="xs" dim>
            {member.two_factor_enabled ? "2FA on" : "2FA off"}
          </Text>
        </View>
      </View>

      {editable ? (
        <View style={{ gap: spacing.sm }}>
          <Select
            label="Role"
            size="sm"
            value={member.role}
            options={roles}
            disabled={update.isPending}
            onChange={(role) => {
              if (!role || role === member.role) return;
              update.mutate(
                {
                  params: { path: { membership: String(member.id) } },
                  body: { role: role as Role },
                },
                { onSuccess: (res) => toast.success("Role updated", res.message) },
              );
            }}
          />
          <View style={{ flexDirection: "row" }}>
            <TextLink size="sm" onPress={() => onRemove(member)}>
              Remove
            </TextLink>
          </View>
        </View>
      ) : (
        <Text size="sm">{member.role_label}</Text>
      )}
    </Card>
  );
}
