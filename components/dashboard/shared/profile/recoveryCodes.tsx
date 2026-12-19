/**
 * components/dashboard/shared/profile/recoveryCodes.tsx
 * The recovery codes, shown once after two-factor is confirmed or the codes
 * are regenerated. Each code works one time if the authenticator is lost;
 * "Copy all" puts every code on the clipboard, one per line. "I've saved them"
 * closes the list.
 */
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { CopyButton } from "./copyButton";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function RecoveryCodes({
  codes,
  onDone,
}: {
  codes: string[];
  onDone: () => void;
}) {
  const { theme, spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <Text size="sm">
        Save these recovery codes somewhere safe. Each one can be used once to
        sign in if you lose access to your authenticator app. They will not be
        shown again.
      </Text>
      <Card bg={theme.backgroundSecondary} padding={spacing.md} style={{ gap: spacing.xs }}>
        {codes.map((code) => (
          <Text key={code} selectable style={{ fontFamily: "monospace" }}>
            {code}
          </Text>
        ))}
      </Card>
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <CopyButton value={codes.join("\n")} title="Copy all" />
        <Button title="I've saved them" fullWidth={false} onPress={onDone} />
      </View>
    </View>
  );
}
