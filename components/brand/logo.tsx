/**
 * components/brand/logo.tsx
 * The Salina logo image (assets/logo.png), optionally with the company name
 * beside it. Used by the public header and the auth screens.
 *
 *   <Logo />                  logo only
 *   <Logo showName />         logo + "Salina Tax Consultancy"
 *   <Logo size={40} />        size is the logo's height
 */
import { Text } from "@/components/ui/text";
import React from "react";
import { Image, View } from "react-native";

export const COMPANY_NAME = "Salina Tax Consultancy";

const logoImage = require("../../assets/images/adaptive-icon.png");
/** Width / height of assets/adaptive-icon.png. */
const LOGO_RATIO = 1;

export function Logo({
  size = 36,
  showName = false,
}: {
  size?: number;
  showName?: boolean;
}) {
  return (
    <View
      accessible
      accessibilityLabel={COMPANY_NAME}
      style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
    >
      <Image
        source={logoImage}
        style={{ height: size, width: size * LOGO_RATIO }}
        resizeMode="contain"
      />
      {showName && (
        <Text size="lg" semibold numberOfLines={1} style={{ flexShrink: 1 }}>
          {COMPANY_NAME}
        </Text>
      )}
    </View>
  );
}
