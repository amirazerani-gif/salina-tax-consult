/**
 * components/public/home/faqSection.tsx
 * "Questions people ask us": an accordion. The first answer starts open and
 * each row toggles on its own (copy in content.ts).
 */
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { FAQ, FAQ_TITLE } from "./content";
import { Section } from "./section";
import { SectionHeading } from "./sectionHeading";

function FaqItem({ q, a, startOpen }: { q: string; a: string; startOpen: boolean }) {
  const { theme, spacing } = useTheme();
  const [open, setOpen] = useState(startOpen);
  return (
    <View
      style={{
        borderTopWidth: 1,
        borderTopColor: theme.border,
        paddingVertical: spacing.md,
        gap: spacing.sm,
      }}
    >
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.md,
        }}
      >
        <Text semibold style={{ flex: 1 }}>
          {q}
        </Text>
        <Icon
          name={open ? "chevron-up" : "chevron-down"}
          size={16}
          color={theme.textSecondary}
        />
      </Pressable>
      {open && <Text dim>{a}</Text>}
    </View>
  );
}

export function FaqSection() {
  const { spacing } = useTheme();
  return (
    <Section style={{ paddingTop: spacing.xxl, gap: spacing.sm }}>
      <View style={{ marginBottom: spacing.sm }}>
        <SectionHeading title={FAQ_TITLE} />
      </View>
      {FAQ.map((item, i) => (
        <FaqItem key={item.q} q={item.q} a={item.a} startOpen={i === 0} />
      ))}
    </Section>
  );
}
