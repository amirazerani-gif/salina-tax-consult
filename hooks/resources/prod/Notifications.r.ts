/**
 * hooks/resources/prod/Notifications.r.ts
 * The signed-in user's notifications (invoice accepted or rejected, export
 * ready…), shared by every role.
 *
 *   useNotifications()        infinite list, newest first, with `unreadCount`
 *   useUnreadCount(enabled)   the number for the header badge; refreshed
 *                             every minute while the app is open
 *   useMarkRead()             mutate({ params: { path: { notification } } })
 *   useMarkAllRead()          mutate({})
 *
 * Marking as read invalidates the list and the badge, so both always show
 * the server's count.
 */
import { nextLaravelPage } from "@/api/pagination";
import { $api } from "@/api/query";
import type { ResItem } from "@/api/types";
import { useQueryClient } from "@tanstack/react-query";

export type AppNotification = ResItem<"/notifications">;

const listKey = () => $api.queryOptions("get", "/notifications").queryKey;
const countKey = () =>
  $api.queryOptions("get", "/notifications/unread-count").queryKey;

export const useNotifications = () =>
  $api.useInfiniteQuery(
    "get",
    "/notifications",
    { params: { query: { per_page: 25 } } },
    {
      pageParamName: "page",
      initialPageParam: 1,
      getNextPageParam: nextLaravelPage,
      select: (data) => ({
        items: data.pages.flatMap((page) => page.data),
        total: data.pages[0]?.meta.total ?? 0,
        unreadCount: data.pages[0]?.meta.unread_count ?? 0,
      }),
      meta: { reportErrors: true },
    },
  );

export const useUnreadCount = (enabled = true) =>
  $api.useQuery("get", "/notifications/unread-count", undefined, {
    enabled,
    select: (res) => res.data.unread_count,
    refetchInterval: 60 * 1000,
  });

function useRefreshNotifications() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: listKey() }),
      queryClient.invalidateQueries({ queryKey: countKey() }),
    ]);
}

export function useMarkRead() {
  const refresh = useRefreshNotifications();
  return $api.useMutation("post", "/notifications/{notification}/read", {
    onSuccess: () => refresh(),
    meta: { skipGlobalError: true },
  });
}

export function useMarkAllRead() {
  const refresh = useRefreshNotifications();
  return $api.useMutation("post", "/notifications/read", {
    onSuccess: () => refresh(),
  });
}
