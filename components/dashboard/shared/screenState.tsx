/**
 * components/dashboard/shared/screenState.tsx
 * The two full-screen states every owner screen needs while it loads its
 * data: a spinner, and a "couldn't load" message with a retry button.
 *
 *   if (isPending) return <ScreenLoading />;
 *   if (isError) return <ScreenError message="…" onRetry={refetch} />;
 */
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { ActivityIndicator, View } from "react-native";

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

export function ScreenLoading() {
  const { theme } = useTheme();
  return (
    <Centered>
      <ActivityIndicator size="large" color={theme.primary} />
    </Centered>
  );
}

export function ScreenError({
  message,
  loading,
  onRetry,
}: {
  message: string;
  loading?: boolean;
  onRetry: () => void;
}) {
  return (
    <Centered>
      <Text medium>{message}</Text>
      <Button
        title="Try again"
        fullWidth={false}
        loading={loading}
        onPress={onRetry}
      />
    </Centered>
  );
}
