import { AuthScreen } from "@/components/auth/authScreen";
import { FormError, inlineErrors } from "@/components/auth/formError";
import { TextLink } from "@/components/auth/textLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTwoFactorChallenge } from "@/hooks/resources/prod/Auth.r";
import { useTheme } from "@/theme";
import { Redirect, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

export default function TwoFactorScreen() {
  const { spacing } = useTheme();
  const { challenge, remember } = useLocalSearchParams<{
    challenge?: string;
    remember?: string;
  }>();

  const [code, setCode] = useState("");
  const [useRecovery, setUseRecovery] = useState(false);
  const { mutate, isPending, error } = useTwoFactorChallenge();
  const { fields, general } = inlineErrors(error);

  if (!challenge) return <Redirect href="/(auth)/login" />;

  const submit = () =>
    mutate({
      challengeToken: challenge,
      code: code.trim(),
      isRecoveryCode: useRecovery,
      remember: remember !== "0",
    });

  return (
    <AuthScreen
      title="Two-factor authentication"
      subtitle={
        useRecovery
          ? "Enter one of your recovery codes"
          : "Enter the 6-digit code from your authenticator app"
      }
      backFallback="/(auth)/login"
    >
      <Input
        label={useRecovery ? "Recovery code" : "Authentication code"}
        placeholder={useRecovery ? "xxxx-xxxx" : "123456"}
        size="lg"
        value={code}
        onChangeText={setCode}
        keyboardType={useRecovery ? "default" : "number-pad"}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={useRecovery ? "off" : "one-time-code"}
        textContentType={useRecovery ? "none" : "oneTimeCode"}
        maxLength={useRecovery ? 32 : 6}
        returnKeyType="go"
        onSubmitEditing={submit}
        error={fields.code ?? fields.recovery_code}
      />

      <FormError message={general} />

      <Button
        title="Verify and log in"
        size="lg"
        loading={isPending}
        loadingTitle="Verifying…"
        onPress={submit}
      />

      <View style={{ alignItems: "center", marginTop: spacing.xs }}>
        <TextLink
          onPress={() => {
            setUseRecovery((v) => !v);
            setCode("");
          }}
        >
          {useRecovery ? "Use an authentication code" : "Use a recovery code"}
        </TextLink>
      </View>
    </AuthScreen>
  );
}
