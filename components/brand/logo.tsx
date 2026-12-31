/**
 * components/brand/logo.tsx
 * The UAE Desk logo image (assets/logo.png), with the company name
 * beside it. Used by the public header and the auth screens.
 *
 *   <Logo />                  logo only
 *   <Logo size={40} />        size is the logo's height
 */
import { Text } from "@/components/ui/text";
import React from "react";
import { Image, View } from "react-native";

export const COMPANY_NAME = "UAE Desk";

const logoImage = require("../../assets/images/logo.png");
/** Width / height of assets/logo.png. */

export function Logo({
  size = 120,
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
        style={{ width: size, height: size/3 }}
        resizeMode="contain"
      />
    </View>
  );
}
