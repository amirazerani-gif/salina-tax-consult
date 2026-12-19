/**
 * screens/dashboard/shared/ProfileScreen.tsx
 * Settings: "Manage your profile and account settings". One scrolling screen
 * divided like the web app by the bar at the top (SectionTabs):
 *
 *   Profile     ProfileSection, then DeleteAccountSection
 *   Password    PasswordSection
 *   Two-factor  TwoFactorSection
 *
 * Only the selected section is visible, but all stay mounted, so what you
 * typed in one is still there when you come back to it.
 *
 * It reads the user from /me (useMe), which the dashboard gate has already
 * loaded. The sections are role-independent, so this screen can move to the
 * shared folder as it is.
 */
import { DeleteAccountSection } from "@/components/dashboard/shared/profile/deleteAccountSection";
import { PasswordSection } from "@/components/dashboard/shared/profile/passwordSection";
import { ProfileSection } from "@/components/dashboard/shared/profile/profileSection";
import { TwoFactorSection } from "@/components/dashboard/shared/profile/twoFactorSection";
import {
  SectionTabs,
  type SettingsSection,
} from "@/components/dashboard/shared/profile/sectionTabs";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { ScreenLoading } from "@/components/dashboard/shared/screenState";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { useMe } from "@/hooks/resources/prod/User.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { data: me } = useMe();
  const [section, setSection] = useState<SettingsSection>("profile");

  if (!me) return <ScreenLoading />;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={{ flex: 1, backgroundColor: theme.background }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: spacing.md,
          paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
          gap: spacing.md,
          maxWidth: 720,
          width: "100%",
          alignSelf: "center",
        }}
      >
        <ScreenHeader
          title="Settings"
          description="Manage your profile and account settings"
        />
        <SectionTabs value={section} onChange={setSection} />
        {/* Keyed by the user so the fields start from the current profile. */}
        <View style={{ gap: spacing.md, display: section === "profile" ? "flex" : "none" }}>
          <ProfileSection key={`${me.id}:${me.email}`} me={me} />
          <DeleteAccountSection />
        </View>
        <View style={{ display: section === "password" ? "flex" : "none" }}>
          <PasswordSection />
        </View>
        <View style={{ display: section === "twoFactor" ? "flex" : "none" }}>
          <TwoFactorSection />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
