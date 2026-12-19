/**
 * screens/dashboard/owner/TeamScreen.tsx
 * Who can access this organization and what they can do: the members (role
 * select and Remove for the owner), pending invitations (Revoke) and the
 * "Invite someone" form. Removing a member and revoking an invitation both
 * ask for confirmation first. Pull down to refresh.
 */
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { InvitationRow } from "@/components/dashboard/owner/team/invitationRow";
import { InviteForm } from "@/components/dashboard/owner/team/inviteForm";
import { MemberRow } from "@/components/dashboard/owner/team/memberRow";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useRemoveMember,
  useRevokeInvitation,
  useTeam,
  type TeamInvitation,
  type TeamMember,
} from "@/hooks/resources/prod/owner/Team.r";
import { useTheme } from "@/theme";
import { useIsFocused } from "expo-router";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TeamScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused(); // the invite form starts empty on every visit
  const { data, isPending, isError, refetch, isRefetching } = useTeam();
  const remove = useRemoveMember();
  const revoke = useRevokeInvitation();
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const [revoking, setRevoking] = useState<TeamInvitation | null>(null);

  if (isPending) return <ScreenLoading />;
  if (isError || !data) {
    return (
      <ScreenError
        message="We couldn't load your team"
        loading={isRefetching}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={{ flex: 1, backgroundColor: theme.background }}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            padding: spacing.md,
            paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
            gap: spacing.sm,
            maxWidth: 720,
            width: "100%",
            alignSelf: "center",
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
              tintColor={theme.primary}
            />
          }
        >
          <ScreenHeader
            title="Team"
            description="Who can access this organization, and what they can do."
          />
          {data.members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              roles={data.roles}
              canManage={data.is_owner}
              onRemove={setRemoving}
            />
          ))}

          {data.invitations.length > 0 ? (
            <View style={{ gap: spacing.md, marginTop: spacing.md }}>
              <Text family="heading" size="xl" accessibilityRole="header">
                Pending invitations
              </Text>
              {data.invitations.map((invitation) => (
                <InvitationRow
                  key={invitation.id}
                  invitation={invitation}
                  canManage={data.is_owner}
                  onRevoke={setRevoking}
                />
              ))}
            </View>
          ) : null}

          {data.is_owner && focused ? (
            <View style={{ marginTop: spacing.lg }}>
              <InviteForm roles={data.roles} />
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmModal
        visible={!!removing}
        title="Remove member"
        message={`${removing?.name ?? "This member"} will lose access to this organization.`}
        confirmLabel="Remove"
        destructive
        loading={remove.isPending}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return;
          remove.mutate(
            { params: { path: { membership: String(removing.id) } } },
            {
              onSuccess: (res) => toast.success("Member removed", res.message),
              onSettled: () => setRemoving(null),
            },
          );
        }}
      />
      <ConfirmModal
        visible={!!revoking}
        title="Revoke invitation"
        message={`The invitation sent to ${revoking?.email ?? "this address"} will stop working.`}
        confirmLabel="Revoke"
        destructive
        loading={revoke.isPending}
        onClose={() => setRevoking(null)}
        onConfirm={() => {
          if (!revoking) return;
          revoke.mutate(
            { params: { path: { invitation: revoking.id } } },
            {
              onSuccess: (res) => toast.success("Invitation revoked", res.message),
              onSettled: () => setRevoking(null),
            },
          );
        }}
      />
    </>
  );
}
