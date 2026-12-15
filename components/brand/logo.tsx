/**
 * components/brand/logo.tsx
 * The Salina mark: a teal rounded square with a serif "S", optionally with
 * the company name beside it. Used by the public header and the auth screens.
 *
 *   <Logo />                  mark only
 *   <Logo showName />         mark + "Salina Tax Consultancy"
 *   <Logo size={40} />
 */
import { Text } from "@/components/ui/text";
import { palette, useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export const COMPANY_NAME = "Salina Tax Consultancy";

export function Logo({
  size = 32,
  showName = false,
}: {
  size?: number;
  showName?: boolean;
}) {
  const { theme, radius } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={COMPANY_NAME}
      style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: radius.sm - 2,
          backgroundColor: theme.primary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          family="heading"
          weight="medium"
          style={{
            color: palette.white,
            fontSize: Math.round(size * 0.55),
            lineHeight: Math.round(size * 0.7),
          }}
        >
          S
        </Text>
      </View>
      {showName && (
        <Text size="lg" semibold numberOfLines={1} style={{ flexShrink: 1 }}>
          {COMPANY_NAME}
        </Text>
      )}
    </View>
  );
}
