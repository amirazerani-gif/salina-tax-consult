/**
 * components/dashboard/shared/received/receivedEmpty.tsx
 * What the received list shows when there is nothing to list: an inbox icon
 * and, while the backend says receiving is not ready (`receiving_ready`,
 * true once an ASP appointment is verified), where to fix that.
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { TextLink } from "@/components/auth/textLink";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function ReceivedEmpty({
  receivingReady,
  filtered,
}: {
  receivingReady: boolean;
  filtered: boolean;
}) {
  const { theme, spacing } = useTheme();
  return (
    <View
      style={{
        alignItems: "center",
        gap: spacing.sm,
        paddingTop: spacing.xl,
        paddingHorizontal: spacing.lg,
      }}
    >
      <Icon name="file-tray-outline" size={32} color={theme.textSecondary} />
      <Text dim style={{ textAlign: "center" }}>
        {filtered ? "No documents match these filters." : "Nothing received yet."}
      </Text>
      {!filtered && !receivingReady ? (
        <>
          <Text size="sm" dim style={{ textAlign: "center" }}>
            Invoices from suppliers arrive here once your ASP appointment is
            confirmed.
          </Text>
          <TextLink size="sm" href={dashboardPath("legal-entities")}>
            Legal entities
          </TextLink>
        </>
      ) : null}
    </View>
  );
}
