/**
 * components/public/home/heroSection.tsx
 * The top of the home page: eyebrow, title, intro, the register button, the
 * "what setting up involves" link and the network notice.
 *
 * The notice ("not connected to the e-invoicing network yet") is shown unless
 * GET /meta says `network_live` is true, so it disappears by itself when the
 * backend goes live.
 *
 *   onSecondaryPress   called by the "What setting up involves" link (the
 *                      screen scrolls to the getting-started section)
 */
import { TextLink } from "@/components/auth/textLink";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useMeta } from "@/hooks/resources/prod/Meta.r";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import { HERO } from "./content";
import { Section } from "./section";

export function HeroSection({
  onSecondaryPress,
}: {
  onSecondaryPress: () => void;
}) {
  const { theme, spacing } = useTheme();
  const { data: meta } = useMeta();
  const showNotice = meta?.network_live !== true;

  return (
    <Section style={{ paddingTop: spacing.lg, gap: spacing.md }}>
      <Text size="sm" dim>
        {HERO.eyebrow}
      </Text>
      <Text family="heading" size="xxl" accessibilityRole="header">
        {HERO.title}
      </Text>
      <Text dim>{HERO.body}</Text>

      <View style={{ gap: spacing.md, marginTop: spacing.xs }}>
        <Button
          title={HERO.cta}
          size="lg"
          onPress={() => router.push("/(auth)/register")}
        />
        <View style={{ alignItems: "flex-start" }}>
          <TextLink onPress={onSecondaryPress}>{HERO.secondary}</TextLink>
        </View>
      </View>

      {showNotice && (
        <View
          style={{
            borderLeftWidth: 2,
            borderLeftColor: theme.secondary,
            paddingLeft: spacing.md,
            marginTop: spacing.sm,
          }}
        >
          <Text size="sm" dim>
            {HERO.notice}
          </Text>
        </View>
      )}
    </Section>
  );
}
