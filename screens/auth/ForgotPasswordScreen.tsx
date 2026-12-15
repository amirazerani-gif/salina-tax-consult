import { AuthScreen } from "@/components/auth/authScreen";
import { FormError, inlineErrors } from "@/components/auth/formError";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { useForgotPassword } from "@/hooks/resources/prod/Auth.r";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

export default function ForgotPasswordScreen() {
  const { theme, spacing } = useTheme();
  const [email, setEmail] = useState("");
  const { mutate, isPending, error, data } = useForgotPassword();
  const { fields, general } = inlineErrors(error);

  const submit = () => mutate({ body: { email: email.trim() } });

  if (data) {
    return (
      <AuthScreen
        title="Check your email"
        subtitle="If an account exists, a reset link is on its way."
      >
        <View style={{ alignItems: "center", gap: spacing.md }}>
          <Icon name="mail-outline" size={32} color={theme.primary} />
          <Text dim style={{ textAlign: "center" }}>
            {data.message}
          </Text>
        </View>
        <Button
          title="Back to log in"
          size="lg"
          variant="outline"
          onPress={() => router.replace("/(auth)/login")}
        />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it."
      backFallback="/(auth)/login"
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
        returnKeyType="go"
        onSubmitEditing={submit}
        error={fields.email}
      />

      <FormError message={general} />

      <Button
        title="Send reset link"
        size="lg"
        loading={isPending}
        loadingTitle="Sending…"
        onPress={submit}
      />
    </AuthScreen>
  );
}
