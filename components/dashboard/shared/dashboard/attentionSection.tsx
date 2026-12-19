/**
 * components/dashboard/shared/dashboard/attentionSection.tsx
 * "Needs your attention": one card per kind of document that needs action,
 * shown only when its count is above zero (GET /dashboard
 * `invoices.attention`). Problems are red, unsent documents amber, drafts
 * neutral. "Review" opens the invoices list pre-filtered.
 *
 * ATTENTION_FILTERS maps each kind to the list filter it opens. The values
 * (`sending`: "problem", "not_sent"; `status`: "draft") are checked against
 * /meta by the invoices screen and ignored if the backend names them
 * differently, so a wrong value shows the unfiltered list rather than an
 * empty one. Confirm them against /meta `invoice_sending_filters`.
 *
 * "Received" has no Review action until the received-documents screen exists.
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { Card } from "@/components/ui/card";
import { Icon, type IconName } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import type { Dashboard } from "@/hooks/resources/prod/Dashboard.r";
import type { InvoiceFilters } from "@/hooks/resources/prod/Invoices.r";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";

type Kind = keyof Dashboard["invoices"]["attention"];
type Tone = "error" | "warning" | "neutral" | "info";

const ATTENTION_FILTERS: Partial<Record<Kind, InvoiceFilters>> = {
  rejected: { sending: "problem" },
  delivery_failed: { sending: "problem" },
  reporting_failed: { sending: "problem" },
  not_sent: { sending: "not_sent" },
  drafts: { status: "draft" },
};

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

const COPY: Record<
  Kind,
  { tone: Tone; icon: IconName; title: (n: number) => string; body: string }
> = {
  rejected: {
    tone: "error",
    icon: "close-circle-outline",
    title: (n) =>
      `${n} ${plural(n, "document", "documents")} rejected by the network`,
    body: "Open each one to see why, correct it and send it again. No credit note is needed: the network never accepted it.",
  },
  delivery_failed: {
    tone: "error",
    icon: "alert-circle-outline",
    title: (n) =>
      `${n} ${plural(n, "document", "documents")} could not be delivered`,
    body: "The buyer did not receive them. Open each one to see why and try again.",
  },
  reporting_failed: {
    tone: "error",
    icon: "alert-circle-outline",
    title: (n) =>
      `${n} ${plural(n, "document", "documents")} not reported to the FTA`,
    body: "Open each one to see what went wrong and retry the report.",
  },
  not_sent: {
    tone: "warning",
    icon: "paper-plane-outline",
    title: (n) =>
      `${n} ${plural(n, "document", "documents")} issued but not sent yet`,
    body: "Send them so your customers receive them and they are reported.",
  },
  drafts: {
    tone: "neutral",
    icon: "create-outline",
    title: (n) => `${n} ${plural(n, "document draft", "document drafts")} to finish`,
    body: "Check them and issue them when ready.",
  },
  received: {
    tone: "info",
    icon: "file-tray-outline",
    title: (n) =>
      `${n} received ${plural(n, "document", "documents")} to review`,
    body: "Documents from your suppliers are waiting for you.",
  },
};

const ORDER: Kind[] = [
  "rejected",
  "delivery_failed",
  "reporting_failed",
  "not_sent",
  "drafts",
  "received",
];

export function AttentionSection({ data }: { data: Dashboard }) {
  const { theme, spacing } = useTheme();
  const attention = data.invoices.attention;
  const kinds = ORDER.filter((k) => attention[k] > 0);
  if (kinds.length === 0) return null;

  const toneColor = (tone: Tone) =>
    tone === "error"
      ? theme.error
      : tone === "warning"
        ? theme.warning
        : tone === "info"
          ? theme.info
          : theme.textSecondary;

  return (
    <View style={{ gap: spacing.sm }}>
      <Text size="sm" semibold dim>
        Needs your attention
      </Text>
      {kinds.map((kind) => {
        const copy = COPY[kind];
        const color = toneColor(copy.tone);
        const filters = ATTENTION_FILTERS[kind];
        const neutral = copy.tone === "neutral";
        return (
          <Card
            key={kind}
            bg={neutral ? theme.surface : `${color}12`}
            style={{ borderColor: neutral ? theme.border : `${color}55` }}
            padding={spacing.md}
          >
            <View style={{ flexDirection: "row", gap: spacing.md }}>
              <Icon name={copy.icon} size={20} color={color} />
              <View style={{ flex: 1, gap: spacing.xs }}>
                <Text medium>{copy.title(attention[kind])}</Text>
                <Text size="sm" dim>
                  {copy.body}
                </Text>
                {filters ? (
                  <Pressable
                    onPress={() =>
                      router.push({
                        pathname: dashboardPath("invoices"),
                        params: filters,
                      })
                    }
                    hitSlop={10}
                    accessibilityRole="button"
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                      marginTop: spacing.xs,
                      alignSelf: "flex-start",
                    }}
                  >
                    <Text size="sm" semibold style={{ color }}>
                      Review
                    </Text>
                    <Icon name="arrow-forward" size={14} color={color} />
                  </Pressable>
                ) : null}
              </View>
            </View>
          </Card>
        );
      })}
    </View>
  );
}
