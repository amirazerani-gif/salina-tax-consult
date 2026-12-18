/**
 * screens/auth/VerifyEmailScreen.tsx
 * Shown to a signed-in account whose email is not verified yet. Verifying
 * happens outside the app (the link in the email), so this screen:
 *  - re-checks /me when the user presses "I've verified my email" and when
 *    the app returns to the foreground, then moves on by itself
 *  - can re-send the email (with a short local cooldown; the server rate
 *    limits too)
 *  - lets the user log out, e.g. to use another address
 *
 * The dashboard gate sends unverified users here; once /me says the email is
 * verified this screen redirects to the dashboard.
 */
import { AuthScreen } from "@/components/auth/authScreen";
import { TextLink } from "@/components/auth/textLink";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { useLogout, useResendVerification } from "@/hooks/resources/prod/Auth.r";
import { useMe } from "@/hooks/resources/prod/User.r";
import { useTheme } from "@/theme";
import { Redirect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { AppState, View } from "react-native";

const RESEND_COOLDOWN_S = 60;

export default function VerifyEmailScreen() {
  const { theme, spacing } = useTheme();
  const { data: me, refetch, isRefetching } = useMe();
  const { mutate: resend, isPending: resending } = useResendVerification();
  const { mutate: logout, isPending: loggingOut } = useLogout();
  const [cooldown, setCooldown] = useState(0);

  // Re-check when the user comes back from their mail app.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void refetch();
    });
    return () => sub.remove();
  }, [refetch]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const check = useCallback(async () => {
    const res = await refetch();
    if (res.data && !res.data.email_verified) {
      toast.info("Not verified yet", "Open the link in the email we sent you.");
    }
  }, [refetch]);

  // The dashboard layout decides which dashboard this user lands on.
  if (me?.email_verified) return <Redirect href="/(dashboard)" />;

  const send = () =>
    resend(undefined, {
      onSuccess: (res) => {
        toast.success("Email sent", res.message);
        setCooldown(RESEND_COOLDOWN_S);
      },
    });

  return (
    <AuthScreen
      title="Verify your email"
      subtitle="One more step before you can continue."
      back={false}
      topLink={
        <TextLink onPress={() => logout()} disabled={loggingOut} muted>
          Log out
        </TextLink>
      }
    >
      <View style={{ alignItems: "center", gap: spacing.md }}>
        <Icon name="mail-unread-outline" size={32} color={theme.primary} />
        <Text dim style={{ textAlign: "center" }}>
          We sent a verification link to{" "}
          <Text medium>{me?.email ?? "your email address"}</Text>. Open it, then
          come back here.
        </Text>
      </View>

      <Button
        title="I've verified my email"
        size="lg"
        loading={isRefetching}
        onPress={() => void check()}
      />
      <Button
        title={cooldown > 0 ? `Resend email (${cooldown}s)` : "Resend email"}
        size="lg"
        variant="outline"
        loading={resending}
        disabled={cooldown > 0}
        onPress={send}
      />
    </AuthScreen>
  );
}
