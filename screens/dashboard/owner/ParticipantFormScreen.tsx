/**
 * screens/dashboard/owner/ParticipantFormScreen.tsx
 * Add and Edit for a customer or supplier in one screen. Two routes render it:
 * createParticipant/index (add, no param) and createParticipant/[id] (edit:
 * the `id` param is the record to load). It loads the emirates list
 * (GET /meta) and, when editing, the record, then renders the form from
 * components/dashboard/owner/createParticipant. The header title follows the mode.
 */
import { ParticipantForm } from "@/components/dashboard/owner/createParticipant/participantForm";
import { ScreenError, ScreenLoading } from "@/components/dashboard/owner/screenState";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Text } from "@/components/ui/text";
import { useMeta } from "@/hooks/resources/prod/Meta.r";
import { useParticipant } from "@/hooks/resources/prod/owner/Participants.r";
import { useTheme } from "@/theme";
import { Tabs, useIsFocused, useLocalSearchParams } from "expo-router";
import React from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ParticipantFormScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;
  // Tab screens stay mounted when you leave them, so the form is mounted only
  // while this screen is focused and keyed by record: every visit starts fresh.
  const focused = useIsFocused();

  const meta = useMeta();
  const detail = useParticipant(id);

  const title = editing ? "Edit customer or supplier" : "Add customer or supplier";
  const loading = meta.isPending || (editing && detail.isPending);
  const failed = meta.isError || (editing && detail.isError);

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
          <View style={{ gap: spacing.xs }}>
            <Text family="heading" size="xxl" accessibilityRole="header">
              {editing && detail.data ? `Edit ${detail.data.name}` : "Add customer or supplier"}
            </Text>
          </View>
          {focused ? (
            <ParticipantForm
              key={id ?? "new"}
              emirates={meta.data.emirates}
              participant={detail.data}
            />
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
