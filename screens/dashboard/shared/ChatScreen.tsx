/** One conversation. Newest at the bottom; new messages arrive through the polling. */
import { Composer } from "@/components/dashboard/shared/messages/composer";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useConversations, useDownloadAttachment, useThread } from "@/hooks/resources/prod/Messages.r";
import { formatDateTime } from "@/lib/format";
import { useTheme } from "@/theme";
import { useIsFocused, useLocalSearchParams } from "expo-router";
import React from "react";
import { FlatList, Pressable, View } from "react-native";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // Keyed so a half-written message never carries over to another chat.
  return <Chat key={id} id={id} />;
}

function Chat({ id }: { id: string }) {
  const { theme, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  // The space under the composer follows the keyboard frame by frame, on the UI
  // thread. `height` is negative while the keyboard is up.
  const keyboard = useReanimatedKeyboardAnimation();
  const rest = insets.bottom + TAB_BAR_CLEARANCE; // clears the floating tab bar
  const gap = spacing.sm;
  const spacer = useAnimatedStyle(() => ({ height: Math.max(rest, gap - keyboard.height.value) }));
  const query = useThread(id, useIsFocused());
  const download = useDownloadAttachment(id);
  const thread = query.data;
  const { side, customer } = useConversations();
  // Customers without services.manage can read but not write.
  const canSend = side === "provider" || !!customer.data?.meta.can_send;

  if (query.isPending) return <ScreenLoading />;
  if (!thread) {
    return <ScreenError message="We couldn't load this conversation" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }
  const lastMine = [...thread.messages].reverse().find((m) => m.mine);

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <Text semibold>{thread.with}</Text>
        <Text size="xs" dim>{thread.context?.label ?? thread.subject}</Text>
      </View>
      <FlatList
        inverted={thread.messages.length > 0}
        data={[...thread.messages].reverse()}
        keyExtractor={(m) => m.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: spacing.md, gap: spacing.sm }}
        ListEmptyComponent={<Text dim style={{ textAlign: "center" }}>No messages yet. Say hello.</Text>}
        renderItem={({ item: m }) => {
          const color = m.mine ? "#fff" : theme.textPrimary;
          return (
            <View style={{ alignItems: m.mine ? "flex-end" : "flex-start" }}>
              <View
                style={{
                  maxWidth: "85%",
                  gap: spacing.xs,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.lg,
                  // The sharp corner points to the sender's side.
                  ...(m.mine ? { borderBottomRightRadius: 2 } : { borderBottomLeftRadius: 2 }),
                  borderWidth: 1,
                  borderColor: m.mine ? theme.primary : theme.borderStrong,
                  backgroundColor: m.mine ? theme.primary : theme.backgroundSecondary,
                }}
              >
                {m.mine ? null : <Text size="xs" semibold style={{ color: theme.primary }}>{m.author}</Text>}
                {m.body ? <Text size="sm" style={{ color }}>{m.body}</Text> : null}
                {m.attachments.map((a) => (
                  <Pressable key={a.id} accessibilityRole="button" onPress={() => download.mutate({ id: a.id, name: a.name })} style={{ flexDirection: "row", gap: spacing.xs, alignItems: "center" }}>
                    <Icon name="document-attach-outline" size={16} color={color} />
                    <Text size="sm" numberOfLines={1} style={{ color, flexShrink: 1, textDecorationLine: "underline" }}>{a.name}</Text>
                  </Pressable>
                ))}
                <Text size="xs" style={{ color, opacity: 0.7, textAlign: "right" }}>{formatDateTime(m.at)}</Text>
              </View>
              {m.id === lastMine?.id && thread.seen_at && thread.seen_at >= m.at ? <Text size="xs" dim>Seen</Text> : null}
            </View>
          );
        }}
      />
      {thread.open && canSend ? <Composer conversation={id} /> : <Text dim style={{ textAlign: "center" }}>{thread.open ? "You can read this conversation but not reply." : "This conversation is closed."}</Text>}
      <Animated.View style={spacer} />
    </View>
  );
}
