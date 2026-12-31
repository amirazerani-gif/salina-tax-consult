/** The scrolling shell of the provider's detail screens: keyboard-aware, pull to refresh. */
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { useTheme } from "@/theme";
import React from "react";
import { RefreshControl } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function ProviderScroll({
  query,
  children,
}: {
  query: { isRefetching: boolean; refetch: () => unknown };
  children: React.ReactNode;
}) {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={spacing.lg}
      contentContainerStyle={{
        padding: spacing.md,
        paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
        gap: spacing.md,
        maxWidth: 720,
        width: "100%",
        alignSelf: "center",
      }}
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching}
          onRefresh={() => void query.refetch()}
          tintColor={theme.primary}
        />
      }
    >
      {children}
    </KeyboardAwareScrollView>
  );
}
