import { FormError, inlineErrors } from "@/components/auth/formError";
import { AuthScreen } from "@/components/auth/authScreen";
import { TextLink } from "@/components/auth/textLink";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { useLogin } from "@/hooks/resources/prod/Auth.r";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { View } from "react-native";
import type { TextInputRef } from "@/components/ui/field";

export default function LoginScreen() {
  const { spacing } = useTheme();
  const passwordRef = useRef<TextInputRef>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const { mutate, isPending, error } = useLogin();
  const { fields, general } = inlineErrors(error);

  const submit = () =>
    mutate(
      { email: email.trim(), password, remember },
      {
        onSuccess: (result) => {
          if (result.kind === "two_factor") {
            router.push({
              pathname: "/(auth)/two-factor",
              params: {
                challenge: result.challengeToken,
                remember: result.remember ? "1" : "0",
              },
            });
          }
        },
      },
    );

  return (
    <AuthScreen
      title="Log in to your account"
      subtitle="Enter your email and password below to log in"
      footer={
        <View style={{ flexDirection: "row", gap: spacing.xs, flexWrap: "wrap" }}>
          <Text dim>Don't have an account?</Text>
          <TextLink href="/(auth)/register" replace>
            Sign up
          </TextLink>
        </View>
      }
    >
      <Input
        label="Email address"
        placeholder="email@example.com"
        size="lg"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        error={fields.email}
      />

      <View style={{ gap: spacing.sm }}>
        <View style={{ alignItems: "flex-end" }}>
          <TextLink href="/(auth)/forgot-password" size="sm">
            Forgot password?
          </TextLink>
        </View>
        <Input
          ref={passwordRef}
          label="Password"
          placeholder="Password"
          size="lg"
          showPasswordToggle
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
          error={fields.password}
        />
      </View>

      <Checkbox checked={remember} onChange={setRemember} label="Remember me" />

      <FormError message={general} />

      <Button
        title="Log in"
        size="lg"
        loading={isPending}
        loadingTitle="Logging in…"
        onPress={submit}
      />
    </AuthScreen>
  );
}
