/**
 * components/dashboard/owner/team/inviteForm.tsx
 * "Invite someone": an email and a role (the roles come from the team
 * response), sent as an email link that expires in 7 days and only works for
 * that address. react-hook-form + zod; a rejected email (already a member,
 * not valid) shows under the field. The form clears after a successful send.
 */
import { FormError } from "@/components/auth/formError";
import {
  createFormFields,
  setServerErrors,
} from "@/components/dashboard/shared/formFields";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useInviteMember,
  type Team, type Role } from "@/hooks/resources/prod/owner/Team.r";
import { useTheme } from "@/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { View } from "react-native";
import { z } from "zod";

const inviteSchema = z.object({
  email: z.email("Enter a valid email address"),
  role: z.string().min(1, "Choose a role"),
});
type InviteValues = z.infer<typeof inviteSchema>;

const F = createFormFields<InviteValues>();

export function InviteForm({ roles }: { roles: Team["roles"] }) {
  const { spacing } = useTheme();
  const invite = useInviteMember();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      email: "",
      role: roles.find((r) => r.value === "member")?.value ?? roles[0]?.value ?? "",
    },
  });

  const send = form.handleSubmit((values) => {
    setFormError(null);
    invite.mutate(
      { body: { ...values, role: values.role as Role } },
      {
        onSuccess: (res) => {
          toast.success("Invitation sent", res.message);
          form.reset({ ...values, email: "" });
        },
        onError: (e) => setFormError(setServerErrors(form, e)),
      },
    );
  });

  return (
    <FormProvider {...form}>
      <View style={{ gap: spacing.md }}>
        <View style={{ gap: spacing.xs }}>
          <Text family="heading" size="xl" accessibilityRole="header">
            Invite someone
          </Text>
          <Text size="sm" dim>
            They'll get an email link. It expires in 7 days and only works for
            that email address.
          </Text>
        </View>
        <F.Input
          name="email"
          label="Email"
          placeholder="colleague@company.ae"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <F.Select name="role" label="Role" options={roles} />
        <FormError message={formError} />
        <Button
          title="Send invite"
          loading={invite.isPending}
          loadingTitle="Sending…"
          onPress={() => void send()}
        />
      </View>
    </FormProvider>
  );
}
