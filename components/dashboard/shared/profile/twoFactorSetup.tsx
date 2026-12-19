/**
 * components/dashboard/shared/profile/twoFactorSetup.tsx
 * The middle of enabling two-factor: the QR code to scan, the setup key to
 * type in by hand, a button that opens the authenticator app on this phone
 * (the `otpauth://` link), and the 6-digit code from the app that confirms
 * it. Nothing is enabled until the code is accepted; then the backend sends
 * the recovery codes (`onConfirmed`).
 */
import { FormError, inlineErrors } from "@/components/auth/formError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { CopyButton } from "./copyButton";
import { useConfirmTwoFactor } from "@/hooks/resources/prod/Settings.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { Linking, View } from "react-native";
import { SvgXml } from "react-native-svg";

export type TwoFactorSetupData = {
  setup_key: string;
  otpauth_url: string;
  qr_code_svg: string;
};

export function TwoFactorSetup({
  setup,
  onConfirmed,
  onCancel,
}: {
  setup: TwoFactorSetupData;
  onConfirmed: (recoveryCodes: string[]) => void;
  onCancel: () => void;
}) {
  const { theme, spacing, radius } = useTheme();
  const confirm = useConfirmTwoFactor();
  const [code, setCode] = useState("");
  const { fields, general } = inlineErrors(confirm.error);

  const submit = () =>
    confirm.mutate(
      { body: { code: code.trim() } },
      { onSuccess: (res) => onConfirmed(res.data.recovery_codes) },
    );

  return (
    <View style={{ gap: spacing.md }}>
      <Text size="sm">
        Scan this QR code with your authenticator app, or enter the setup key
        by hand (copy it with the button). Then type the 6-digit code the app shows.
      </Text>
      <View
        style={{
          alignSelf: "center",
          padding: spacing.md,
          borderRadius: radius.md,
          backgroundColor: "#FFFFFF",
        }}
      >
        <SvgXml xml={setup.qr_code_svg} width={192} height={192} />
      </View>
      <View style={{ gap: spacing.xs }}>
        <Text size="xs" dim>
          Setup key
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <Text
            selectable
            semibold
            style={{ flex: 1, fontFamily: "monospace", color: theme.textPrimary }}
          >
            {setup.setup_key}
          </Text>
          <CopyButton value={setup.setup_key} />
        </View>
      </View>
      <View style={{ flexDirection: "row" }}>
        <Button
          title="Open authenticator app"
          variant="outline"
          fullWidth={false}
          onPress={() => void Linking.openURL(setup.otpauth_url).catch(() => undefined)}
        />
      </View>
      <Input
        label="Code from the app"
        placeholder="123456"
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        maxLength={6}
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        returnKeyType="go"
        onSubmitEditing={submit}
        error={fields.code}
      />
      <FormError message={general} />
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <Button
          title="Confirm"
          fullWidth={false}
          disabled={code.trim().length < 6}
          loading={confirm.isPending}
          onPress={submit}
        />
        <Button
          title="Cancel"
          variant="outline"
          fullWidth={false}
          disabled={confirm.isPending}
          onPress={onCancel}
        />
      </View>
    </View>
  );
}
