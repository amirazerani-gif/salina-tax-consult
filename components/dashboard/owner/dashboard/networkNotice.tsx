/**
 * components/dashboard/owner/dashboard/networkNotice.tsx
 * The amber "Test mode" notice, shown while GET /dashboard says the
 * e-invoicing network is not live (`network.live` is false). It disappears
 * on its own once the backend connects.
 */
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import type { Dashboard } from "@/hooks/resources/prod/owner/Dashboard.r";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function NetworkNotice({ data }: { data: Dashboard }) {
  const { theme, spacing } = useTheme();
  if (data.network.live) return null;

  return (
    <Card
      bg={`${theme.warning}14`}
      style={{ borderColor: `${theme.warning}55` }}
      padding={spacing.md}
    >
      <View style={{ flexDirection: "row", gap: spacing.md }}>
        <Icon name="flask-outline" size={20} color={theme.warning} />
        <Text size="sm" style={{ flex: 1 }}>
          <Text size="sm" semibold>
            Test mode: not connected to the UAE e-invoicing network.{" "}
          </Text>
          Documents you send here are not delivered to buyers or reported to
          the FTA, and nothing is received from suppliers. Live e-invoicing
          starts once we connect to our accredited partner and your
          appointment of it as your ASP is confirmed.
        </Text>
      </View>
    </Card>
  );
}
