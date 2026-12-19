/**
 * screens/dashboard/shared/CreateInvoiceScreen.tsx
 * New invoice and Edit invoice in one screen. Two routes render it:
 * createInvoice/index (create, no param) and createInvoice/[id] (edit: the
 * `id` param is the document to load and edit). It loads what the form needs
 * (GET /invoices/form-options, and the document when editing), then renders
 * the form from components/dashboard/shared/createInvoice.
 *
 * Only a draft the backend allows editing (`can.edit`) opens in edit mode;
 * anything else shows a message instead of a form that would be refused.
 * The header title follows the mode.
 */
import { InvoiceForm } from "@/components/dashboard/shared/createInvoice/invoiceForm";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import {
  useInvoice,
  useInvoiceFormOptions,
} from "@/hooks/resources/prod/Invoices.r";
import { useTheme } from "@/theme";
import { router, Tabs, useIsFocused, useLocalSearchParams } from "expo-router";
import React from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function Centered({ children }: { children: React.ReactNode }) {
  const { theme, spacing } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.md,
        padding: spacing.lg,
        backgroundColor: theme.background,
      }}
    >
      {children}
    </View>
  );
}

export default function InvoiceFormScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;
  // Tab screens stay mounted when you leave them, so the form is mounted only
  // while this screen is focused and keyed by record: every visit starts fresh.
  const focused = useIsFocused();

  const options = useInvoiceFormOptions();
  const detail = useInvoice(id);

  const original = detail.data?.invoice.original_invoice;
  const title = !editing
    ? "New invoice"
    : original
      ? `Edit credit note for ${original.invoice_number}`
      : "Edit invoice";
  const loading = options.isPending || (editing && detail.isPending);
  const failed = options.isError || (editing && detail.isError);

  let body: React.ReactNode;
  if (loading) {
    body = (
      <Centered>
        <ActivityIndicator size="large" color={theme.primary} />
      </Centered>
    );
  } else if (failed || !options.data) {
    body = (
      <Centered>
        <Text medium>We couldn't load the form</Text>
        <Button
          title="Try again"
          fullWidth={false}
          onPress={() => {
            void options.refetch();
            if (editing) void detail.refetch();
          }}
        />
      </Centered>
    );
  } else if (editing && !detail.data?.can.edit) {
    body = (
      <Centered>
        <Text medium>This document can't be edited</Text>
        <Text dim style={{ textAlign: "center" }}>
          Reopen it as a draft first if it needs correcting.
        </Text>
        <Button
          title="Back"
          variant="outline"
          fullWidth={false}
          onPress={() => router.back()}
        />
      </Centered>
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
            padding: spacing.lg,
            paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
            gap: spacing.lg,
            maxWidth: 720,
            width: "100%",
            alignSelf: "center",
          }}
        >
          <View style={{ gap: spacing.xs }}>
            <Text family="heading" size="xxl" accessibilityRole="header">
              {title}
            </Text>
            <Text size="sm" dim>
              Drafts can be saved incomplete. All tax checks run when you
              finalise.
            </Text>
          </View>
          {focused ? (
            <InvoiceForm
              key={id ?? "new"}
              options={options.data}
              invoice={detail.data?.invoice}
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
