/**
 * components/navigation/header.tsx
 * The signed-in header: a back button (when there is somewhere to go back
 * to), the screen title, and on the right a bell with the unread
 * notifications count and an avatar that opens the Settings screen. The public side has its own header (publicHeader.tsx).
 *
 * Use it as the `header` option of any navigator, passing only a title:
 *   <Stack screenOptions={{ header: ({ options, route }) => (
 *     <AppHeader title={options.title ?? route.name} />
 *   ) }} />
 *
 * It applies the top safe-area inset itself, so screens beneath it should not
 * add `insets.top`.
 *
 *   back   true or false to force the back button; omitted, it shows when the
 *          router has history to go back to.
 */
import { Avatar } from "@/components/ui/avatar";
import { Text } from "@/components/ui/text";
import { useHasProvider, useMessagingSide, useUnreadMessages } from "@/hooks/resources/prod/Messages.r";
import { useUnreadCount } from "@/hooks/resources/prod/Notifications.r";
import { useMe } from "@/hooks/resources/prod/User.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { useTheme } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { router, useCanGoBack } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const HEADER_HEIGHT = 52;

type AppHeaderProps = {
  title?: string;
  back?: boolean;
};

/** The red count on a header icon; nothing when zero. */
function CountBadge({ count }: { count: number }) {
  const { theme } = useTheme();
  if (count <= 0) return null;
  return (
    <View
      style={{
        position: "absolute",
        top: -5,
        right: -6,
        minWidth: 16,
        height: 16,
        paddingHorizontal: 4,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: theme.error,
      }}
    >
      <Text size="xs" semibold style={{ color: "#fff", fontSize: 10, lineHeight: 12 }}>
        {count > 99 ? "99+" : count}
      </Text>
    </View>
  );
}

export function AppHeader({ title, back }: AppHeaderProps) {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { data: me } = useMe();
  const canGoBack = useCanGoBack();
  const showBack = back ?? canGoBack;
  const { data: unread = 0 } = useUnreadCount();
  // Providers always have chat; a company only when a provider invited it.
  const side = useMessagingSide();
  const hasProvider = useHasProvider();
  const chat = side === "provider" || hasProvider;
  const unreadMessages = useUnreadMessages(chat);

  return (
    <View
      style={{
        paddingTop: insets.top,
        backgroundColor: theme.background,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
      }}
    >
      <View
        style={{
          height: HEADER_HEIGHT,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: spacing.md,
          gap: spacing.sm,
        }}
      >
        {showBack && (
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={22} color={theme.textPrimary} />
          </Pressable>
        )}

        <Text size="lg" medium numberOfLines={1} style={{ flex: 1 }}>
          {title}
        </Text>

        {chat ? (
          <Pressable
            onPress={() => router.push(dashboardPath("messages"))}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={unreadMessages > 0 ? `Messages, ${unreadMessages} unread` : "Messages"}
          >
            <Ionicons name="chatbubbles-outline" size={22} color={theme.textPrimary} />
            <CountBadge count={unreadMessages} />
          </Pressable>
        ) : null}

        {(
          <Pressable
            onPress={() => router.push(dashboardPath("notifications"))}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={
              unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
            }
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color={theme.textPrimary}
            />
            <CountBadge count={unread} />
          </Pressable>
        )}

        <Pressable
          onPress={() => router.push(dashboardPath("profile"))}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Open settings"
        >
          <Avatar name={me?.name} size={32} />
        </Pressable>
      </View>
    </View>
  );
}
