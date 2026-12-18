/**
 * screens/dashboard/owner/LegalEntityFormScreen.tsx
 * Add and Edit for a legal entity in one screen. Two routes render it:
 * createLegalEntity/index (add) and createLegalEntity/[id] (edit: the `id`
 * param is the entity to load). It loads the emirates (GET /meta) and, when
 * editing, the entity, then renders the form and, once the backend names its
 * ASP partner, the ASP appointment card (components/dashboard/owner/
 * createLegalEntity). The header title follows the mode.
 */
import { AspAppointment } from "@/components/dashboard/owner/createLegalEntity/aspAppointment";
import { LegalEntityForm } from "@/components/dashboard/owner/createLegalEntity/legalEntityForm";
import { ScreenError, ScreenLoading } from "@/components/dashboard/owner/screenState";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Text } from "@/components/ui/text";
import { useMeta } from "@/hooks/resources/prod/Meta.r";
import {
  useLegalEntities,
  useLegalEntity,
} from "@/hooks/resources/prod/owner/LegalEntities.r";
import { useTheme } from "@/theme";
import { Tabs, useIsFocused, useLocalSearchParams } from "expo-router";
import React from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function LegalEntityFormScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;
  // Tab screens stay mounted when you leave them, so the form is mounted only
  // while this screen is focused and keyed by record: every visit starts fresh.
  const focused = useIsFocused();

  const meta = useMeta();
  const detail = useLegalEntity(id);
  const list = useLegalEntities(); // for the partner's name; cached from the list screen

  const title = editing ? "Edit legal entity" : "Add legal entity";
  const loading = meta.isPending || (editing && detail.isPending);
  const failed = meta.isError || (editing && detail.isError);
  const partner = list.data?.partner ?? null;

  let body: React.ReactNode;
  if (loading) {
    body = <ScreenLoading />;
  } else if (failed || !meta.data) {
    body = (
      <ScreenError
        message="We couldn't load the form"
        onRetry={() => {
          void meta.refetch();
          if (editing) void detail.refetch();
        }}
      />
    );
  } else {
    body = (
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
          <Text family="heading" size="xxl" accessibilityRole="header">
            {title}
          </Text>
          {focused ? (
            <LegalEntityForm
              key={id ?? "new"}
              emirates={meta.data.emirates}
              entity={detail.data}
            />
          ) : null}
          {focused && detail.data && partner ? (
            <AspAppointment entity={detail.data} partner={partner} />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <>
      <Tabs.Screen options={{ title }} />
      {body}
    </>
  );
}
