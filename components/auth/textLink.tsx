/**
 * components/auth/textLink.tsx
 * An underlined text link, as used for "Forgot password?", "Sign up" and
 * "Back to the website". Navigates with the router, or runs `onPress`.
 *
 *   <TextLink href="/(auth)/register">Sign up</TextLink>
 *   <TextLink onPress={logout}>Log out</TextLink>
 *   <TextLink href="/" replace muted>Back to the website</TextLink>
 *
 * Props   href | onPress, replace (use router.replace), muted (secondary
 *         color, regular weight), size (a Text size, default sm).
 */
import { Text } from "@/components/ui/text";
import { useTheme, type TextSize } from "@/theme";
import { router, type Href } from "expo-router";
import React from "react";
import { Pressable } from "react-native";

export interface TextLinkProps {
  href?: Href;
  onPress?: () => void;
  replace?: boolean;
  muted?: boolean;
  size?: TextSize;
  disabled?: boolean;
  children: React.ReactNode;
}

export function TextLink({
  href,
  onPress,
  replace,
  muted,
  size = "md",
  disabled,
  children,
}: TextLinkProps) {
  const { theme } = useTheme();
  const press = () => {
    if (onPress) return onPress();
    if (href) replace ? router.replace(href) : router.push(href);
  };
  return (
    <Pressable
      onPress={press}
      disabled={disabled}
      hitSlop={10}
      accessibilityRole="link"
      style={{ opacity: disabled ? 0.5 : 1 }}
    >
      <Text
        size={size}
        weight={muted ? "regular" : "medium"}
        style={{
          color: muted ? theme.textSecondary : theme.textPrimary,
          textDecorationLine: "underline",
          textDecorationColor: theme.borderStrong,
        }}
      >
        {children}
      </Text>
    </Pressable>
  );
}
