/**
 * components/dashboard/shared/profile/deleteAccountSection.tsx
 * "Delete account": closes the user's sign-in (the organization's invoices
 * and records are kept). A warning card, and a "Delete account" button that
 * opens a dialog asking for the password (DELETE /settings/profile). The
 * backend refuses while the user is the only owner of an organization and
 * says so; that message shows in the dialog. On success the session ends
 * and the app returns to the public page.
 */
import { FormError, inlineErrors } from "@/components/auth/formError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Text } from "@/components/ui/text";
import { useDeleteAccount } from "@/hooks/resources/prod/Settings.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export function DeleteAccountSection() {
  const { theme, spacing, radius } = useTheme();
  const remove = useDeleteAccount();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const { fields, general } = inlineErrors(remove.error);

  const close = () => {
    setOpen(false);
    setPassword("");
    remove.reset();
  };

  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ gap: 2 }}>
        <Text family="heading" size="xl" accessibilityRole="header">
          Delete account
        </Text>
        <Text size="sm" dim>
          Close your sign-in. Your organization's invoices and records are kept.
        </Text>
      </View>
      <View
        style={{
          gap: spacing.sm,
          padding: spacing.md,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: `${theme.error}40`,
          backgroundColor: `${theme.error}12`,
        }}
      >
        <Text semibold style={{ color: theme.error }}>
          Warning
        </Text>
        <Text size="sm" style={{ color: theme.error }}>
          This cannot be undone. If you are the only owner of an organization,
          make someone else an owner first.
        </Text>
        <View style={{ flexDirection: "row" }}>
          <Button
            title="Delete account"
            fullWidth={false}
            style={{ backgroundColor: theme.error }}
            onPress={() => setOpen(true)}
          />
        </View>
      </View>

      <Modal visible={open} onClose={close} variant="center" title="Delete account">
        <View style={{ gap: spacing.md }}>
          <Text>Enter your password to delete your account.</Text>
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            showPasswordToggle
            autoComplete="current-password"
            textContentType="password"
            error={fields.password}
          />
          <FormError message={general} />
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Button
                title="Cancel"
                variant="outline"
                disabled={remove.isPending}
                onPress={close}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                title="Delete"
                disabled={!password}
                loading={remove.isPending}
                style={{ backgroundColor: theme.error }}
                onPress={() => remove.mutate({ body: { password } })}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
