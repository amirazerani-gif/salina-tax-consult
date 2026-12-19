/**
 * screens/dashboard/shared/NotificationsScreen.tsx
 * The user's notifications, newest first, for every role. Unread ones have a
 * dot; pressing one marks it read and opens what it is about. "Mark all as
 * read" shows while something is unread. Pages in as you scroll; pull down
 * to refresh. The same count feeds the bell in the header.
 */
import { NotificationRow } from "@/components/dashboard/shared/notifications/notificationRow";
import { PagedList } from "@/components/dashboard/shared/pagedList";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { Button } from "@/components/ui/button";
import {
  useMarkAllRead,
  useNotifications,
} from "@/hooks/resources/prod/Notifications.r";
import React from "react";

export default function NotificationsScreen() {
  const query = useNotifications();
  const markAll = useMarkAllRead();
  const unread = query.data?.unreadCount ?? 0;

  return (
    <PagedList
      query={query}
      items={query.data?.items ?? []}
      keyExtractor={(item) => item.id}
      renderItem={(item) => <NotificationRow item={item} />}
      header={
        <ScreenHeader
          title="Notifications"
          action={
            unread > 0 ? (
              <Button
                title="Mark all as read"
                variant="outline"
                fullWidth={false}
                loading={markAll.isPending}
                onPress={() => markAll.mutate({})}
              />
            ) : undefined
          }
        />
      }
      emptyMessage="You're all caught up."
      errorMessage="We couldn't load your notifications. Pull down to try again."
    />
  );
}
