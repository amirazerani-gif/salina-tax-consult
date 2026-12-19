/**
 * components/auth/authScreen.tsx
 * The shared frame of every auth screen (login, register, forgot and reset
 * password, two-factor, verify email): a back button and the logo, a serif
 * title with a subtitle, the form in a card, an optional line under the card,
 * and the copyright footer. The title, card and footer are centred vertically
 * between the logo row and the copyright. It scrolls and the focused field
 * lifts above the keyboard (react-native-keyboard-controller).
 *
 *   <AuthScreen title="Log in to your account" subtitle="…" footer={<…/>}>
 *     <Input … />
 *     <Button … />
 *   </AuthScreen>
 *
 *   back          show the back button (default true). It goes back in the
 *                 stack, or to `backFallback` when there is nothing to go
 *                 back to (a deep link opened the screen).
 *   backFallback  where back goes with no history (default the public page)
 *   topLink       an optional node at the top right (verify email shows
 *                 "Log out")
 *   footer        content centred under the card ("Don't have an account?")
 */
import { Logo, COMPANY_NAME } from "@/components/brand/logo";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import { router, type Href } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export interface AuthScreenProps {
  title: string;
  subtitle?: string;
  back?: boolean;
  backFallback?: Href;
  topLink?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function AuthScreen({
  title,
  subtitle,
  back = true,
  backFallback = "/",
  topLink,
  footer,
  children,
}: AuthScreenProps) {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(backFallback);

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <KeyboardAwareScrollView
        bottomOffset={spacing.lg}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + spacing.md,
          paddingBottom: insets.bottom + spacing.lg,
          paddingHorizontal: spacing.lg,
          maxWidth: 520,
          width: "100%",
          alignSelf: "center",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: spacing.md,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.md,
              flexShrink: 1,
            }}
          >
            {back && (
              <Pressable
                onPress={goBack}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Go back"
              >
                <Icon name="arrow-back" size={22} color={theme.textPrimary} />
              </Pressable>
            )}
            <View style={{ flexShrink: 1 }}>
              <Logo showName />
            </View>
          </View>
          {topLink}
        </View>

        <View
          style={{
            flex: 1,
            justifyContent: "center",
            gap: spacing.lg,
            paddingVertical: spacing.lg,
          }}
        >
          <View style={{ gap: spacing.sm }}>
            <Text family="heading" size="xxl" accessibilityRole="header">
              {title}
            </Text>
            {subtitle ? <Text dim>{subtitle}</Text> : null}
          </View>

          <Card padding={spacing.lg} style={{ gap: spacing.md + 2 }}>
            {children}
          </Card>

          {footer ? (
            <View style={{ alignItems: "center" }}>{footer}</View>
          ) : null}
        </View>

        <Text size="sm" dim style={{ textAlign: "center" }}>
          © {new Date().getFullYear()} {COMPANY_NAME}
        </Text>
      </KeyboardAwareScrollView>
    </View>
  );
}
