import { AuthScreen } from "@/components/auth/authScreen";
import { FormError, inlineErrors } from "@/components/auth/formError";
import { PasswordRules } from "@/components/auth/passwordRules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useResetPassword } from "@/hooks/resources/prod/Auth.r";
import { useMeta } from "@/hooks/resources/prod/Meta.r";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ token?: string; email?: string }>();
  const { data: meta } = useMeta();

  const [token, setToken] = useState(params.token ?? "");
  const [email, setEmail] = useState(params.email ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const { mutate, isPending, error } = useResetPassword();
  const { fields, general } = inlineErrors(error);

  const submit = () =>
    mutate(
      {
        body: {
          token: token.trim(),
          email: email.trim(),
          password,
          password_confirmation: confirm,
        },
      },
      {
        onSuccess: (res) => {
          toast.success("Password updated", res.message);
          router.replace("/(auth)/login");
        },
      },
    );

  return (
    <AuthScreen
      title="Set a new password"
      subtitle="Choose a password you haven't used here before."
      backFallback="/(auth)/login"
    >
      {!params.email && (
        <Input
          label="Email address"
          placeholder="email@example.com"
          size="lg"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          error={fields.email}
        />
      )}
      {!params.token && (
        <Input
          label="Reset token"
          placeholder="Paste the token from your email"
          size="lg"
          value={token}
          onChangeText={setToken}
          autoCapitalize="none"
          autoCorrect={false}
          error={fields.token}
        />
      )}

      <Input
        label="New password"
        placeholder="Create a password"
        size="lg"
        showPasswordToggle
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
        error={fields.password}
      />
      <PasswordRules password={password} rules={meta?.password_rules} />

      <Input
        label="Confirm password"
        placeholder="Repeat the password"
        size="lg"
        showPasswordToggle
        secureTextEntry
        value={confirm}
        onChangeText={setConfirm}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
        error={fields.password_confirmation}
      />

      <FormError message={general} />

      <Button
        title="Reset password"
        size="lg"
        loading={isPending}
        loadingTitle="Saving…"
        onPress={submit}
      />
    </AuthScreen>
  );
}
