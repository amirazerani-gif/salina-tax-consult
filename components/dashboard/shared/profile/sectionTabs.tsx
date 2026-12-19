/**
 * components/dashboard/shared/profile/sectionTabs.tsx
 * The small bar at the top of Settings that divides it into sections like
 * the web app's side menu: Profile, Password, Two-factor. The selected one
 * gets a tinted pill; the screen owns which one is selected.
 *
 *   <SectionTabs value={section} onChange={setSection} />
 */
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { Pressable, View } from "react-native";

export type SettingsSection = "profile" | "password" | "twoFactor";

const TABS: { value: SettingsSection; label: string }[] = [
  { value: "profile", label: "Profile" },
  { value: "password", label: "Password" },
  { value: "twoFactor", label: "Two-factor" },
];

export function SectionTabs({
  value,
  onChange,
}: {
  value: SettingsSection;
  onChange: (value: SettingsSection) => void;
}) {
  const { theme, spacing, radius } = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: "row",
        gap: spacing.xs,
        padding: spacing.xs,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.surface,
      }}
    >
      {TABS.map((tab) => {
        const active = tab.value === value;
        return (
          <Pressable
            key={tab.value}
            onPress={() => onChange(tab.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={{
              flex: 1,
              alignItems: "center",
              paddingVertical: spacing.sm,
              borderRadius: radius.sm,
              backgroundColor: active ? `${theme.primary}1F` : "transparent",
            }}
          >
            <Text
              size="sm"
              semibold={active}
              medium={!active}
              style={{ color: active ? theme.primary : theme.textSecondary }}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
