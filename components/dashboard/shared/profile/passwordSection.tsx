/**
 * components/dashboard/shared/profile/passwordSection.tsx
 * "Update password": current password, new password (with the rule chips
 * from /meta) and its confirmation, saved with PUT /settings/password. The
 * confirmation is checked here; everything else (a wrong current password,
 * a weak new one) comes back from the backend and shows under its field.
 * The fields clear after a successful save.
 */
import { PasswordRules } from "@/components/auth/passwordRules";
import { FormError, inlineErrors } from "@/components/auth/formError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useMeta } from "@/hooks/resources/prod/Meta.r";
import { useUpdatePassword } from "@/hooks/resources/prod/Settings.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";
import { SectionCard } from "./sectionCard";

export function PasswordSection() {
  const { spacing } = useTheme();
  const { data: meta } = useMeta();
  const update = useUpdatePassword();
  const { fields, general } = inlineErrors(update.error);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm.length > 0 && next !== confirm;

  const save = () => {
    if (next !== confirm) return;
    update.mutate(
      {
        body: {
          current_password: current,
          password: next,
          password_confirmation: confirm,
        },
      },
      {
        onSuccess: (res) => {
          toast.success("Password updated", res.message);
          setCurrent("");
          setNext("");
          setConfirm("");
        },
      },
    );
  };

  return (
    <SectionCard
      title="Update password"
      description="Ensure your account is using a long, random password to stay secure"
    >
      <View style={{ gap: spacing.md }}>
        <Input
          label="Current password"
          placeholder="Current password"
          value={current}
          onChangeText={setCurrent}
          secureTextEntry
          showPasswordToggle
          autoComplete="current-password"
          textContentType="password"
          error={fields.current_password}
        />
        <View style={{ gap: spacing.sm }}>
          <Input
            label="New password"
            placeholder="New password"
            value={next}
            onChangeText={setNext}
            secureTextEntry
            showPasswordToggle
            autoComplete="new-password"
            textContentType="newPassword"
            error={fields.password}
          />
          <PasswordRules password={next} rules={meta?.password_rules} />
        </View>
        <Input
          label="Confirm password"
          placeholder="Confirm password"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
          showPasswordToggle
          autoComplete="new-password"
          textContentType="newPassword"
          error={mismatch ? "The passwords do not match" : fields.password_confirmation}
        />
        <FormError message={general} />
        <View style={{ flexDirection: "row" }}>
          <Button
            title="Save password"
            fullWidth={false}
            disabled={!current || !next || !confirm}
            loading={update.isPending}
            loadingTitle="Saving…"
            onPress={save}
          />
        </View>
      </View>
    </SectionCard>
  );
}
