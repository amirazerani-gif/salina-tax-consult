/**
 * components/dashboard/shared/notifications/notificationRow.tsx
 * One notification: an unread dot, the title, the message, the time and an
 * "Open" link when it points at something the app has a screen for (an
 * invoice). Pressing the row marks it as read and opens that screen.
 *
 * The backend's `url` is a web path ("/invoices/<id>"); notificationTarget()
 * maps it onto this app's routes and returns null for what has no screen.
 */
import { TextLink } from "@/components/auth/textLink";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import {
  useMarkRead,
  type AppNotification,
} from "@/hooks/resources/prod/Notifications.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatDateTime } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";

type Target = { pathname: string; id: string };

/** "/invoices/abc" → this dashboard's invoice route; null when there is no screen. */
function notificationTarget(url: string): Target | null {
  const invoice = url.match(/^\/invoices\/([^/?#]+)/);
  if (invoice) return { pathname: dashboardPath("invoiceDetails/[id]"), id: invoice[1] };
  const received = url.match(/^\/received\/([^/?#]+)/);
  if (received) return { pathname: dashboardPath("receivedDetails/[id]"), id: received[1] };
  // Customer side of the provider relationship.
  const chat = url.match(/^\/messages\/([^/?#]+)/);
  if (chat) return { pathname: dashboardPath("chat/[id]"), id: chat[1] };
  const bill = url.match(/^\/provider-invoices\/([^/?#]+)/);
  if (bill) return { pathname: dashboardPath("providerInvoice/[id]"), id: bill[1] };
  if (/^\/my-provider/.test(url)) return { pathname: dashboardPath("myProvider"), id: "" };
  const own = url.match(/^\/provider\/(customers|messages|invoices)\/([^/?#]+)/);
  if (own) {
    const route = own[1] === "customers" ? "customer/[id]" : own[1] === "messages" ? "chat/[id]" : "invoice/[id]";
    return { pathname: dashboardPath(route), id: own[2] };
  }
  const job = url.match(/^\/provider\/(jobs|marketplace)\/([^/?#]+)/);
  if (job)
    return {
      pathname: dashboardPath(job[1] === "jobs" ? "job/[id]" : "marketJob/[id]"),
      id: job[2],
    };
  return null;
}

export function NotificationRow({ item }: { item: AppNotification }) {
  const { theme, spacing } = useTheme();
  const markRead = useMarkRead();
  const target = notificationTarget(item.url);

  const open = () => {
    if (!item.read) {
      markRead.mutate({ params: { path: { notification: item.id } } });
    }
    if (target) {
      router.push({ pathname: target.pathname as never, params: { id: target.id } });
    }
  };

  return (
    <Pressable onPress={open} accessibilityRole="button">
      <Card
        padding={spacing.md}
        style={{ flexDirection: "row", gap: spacing.md, alignItems: "flex-start" }}
      >
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            marginTop: 7,
            backgroundColor: item.read ? "transparent" : theme.primary,
          }}
        />
        <View style={{ flex: 1, gap: spacing.xs }}>
          <Text semibold>{item.title}</Text>
          <Text size="sm" dim>
            {item.message}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <Text size="xs" dim>
              {formatDateTime(item.created_at)}
            </Text>
            {target ? (
              <TextLink size="xs" onPress={open}>
                Open
              </TextLink>
            ) : null}
          </View>
        </View>
      </Card>
    </Pressable>
  );
}
