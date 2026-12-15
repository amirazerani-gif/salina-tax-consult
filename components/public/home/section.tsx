/**
 * components/public/home/section.tsx
 * A full-width band of the home page whose content is centred and capped in
 * width for tablets. Every home section is wrapped in one, so the padding and
 * the cap live in a single place.
 *
 *   <Section style={{ paddingTop: spacing.xxl, gap: spacing.lg }}>…</Section>
 */
import { useTheme } from "@/theme";
import React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

export function Section({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { spacing } = useTheme();
  return (
    <View
      style={[
        {
          width: "100%",
          maxWidth: 720,
          alignSelf: "center",
          paddingHorizontal: spacing.lg,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
