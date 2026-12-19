/**
 * components/dashboard/shared/profile/passwordAction.tsx
 * "Confirm your password" plus a button: the shape of every sensitive
 * two-factor action (start setup, regenerate recovery codes, disable). The
 * password is kept here and sent with `onSubmit`; the mutation's error is
 * shown under the field (a wrong password) or above the button.
 *
 *   <PasswordAction
 *     label="Confirm your password to begin"
 *     buttonTitle="Set up two-factor authentication"
 *     pending={start.isPending}
 *     error={start.error}
 *     onSubmit={(password) => start.mutate({ body: { password } })}
 *   />
 */
import { FormError, inlineErrors } from "@/components/auth/formError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export function PasswordAction({
  label = "Confirm your password",
  buttonTitle,
  destructive,
  variant,
  pending,
  error,
  onSubmit,
}: {
  label?: string;
  buttonTitle: string;
  destructive?: boolean;
  variant?: "solid" | "outline";
  pending: boolean;
  error: unknown;
  onSubmit: (password: string) => void;
}) {
  const { theme, spacing } = useTheme();
  const [password, setPassword] = useState("");
  const { fields, general } = inlineErrors(error);

  return (
    <View style={{ gap: spacing.md }}>
      <Input
        label={label}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        showPasswordToggle
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={() => password && onSubmit(password)}
        error={fields.password}
      />
      <FormError message={general} />
      <View style={{ flexDirection: "row" }}>
        <Button
          title={buttonTitle}
          variant={variant}
          fullWidth={false}
          disabled={!password}
          loading={pending}
          style={destructive ? { backgroundColor: theme.error } : undefined}
          onPress={() => onSubmit(password)}
        />
      </View>
    </View>
  );
}
