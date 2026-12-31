/** Conversations: a provider picks a customer to message, a customer messages their provider. */
import { NoCustomersNotice } from "@/components/dashboard/provider/noCustomersNotice";
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { useConversations, useOpenConversation } from "@/hooks/resources/prod/Messages.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { formatDateTime } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, View } from "react-native";

export default function MessagesScreen() {
  const { theme, spacing } = useTheme();
  const [search, setSearch] = useState("");
  const { side, provider, customer, query } = useConversations(search.trim() || undefined);
  const open = useOpenConversation();
  const chat = (id: string) => router.push({ pathname: dashboardPath("chat/[id]"), params: { id } });

  if (query.isPending && !search) return <ScreenLoading />;
  if (query.isError && !query.data) {
    return <ScreenError message="We couldn't load your messages" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }
  const customers = side === "provider" ? provider.data?.meta.customers : undefined;
  const canStart =
    side === "customer" &&
    !search &&
    !!customer.data?.meta.can_send &&
    !!customer.data.meta.has_provider &&
    !customer.data.data.some((c) => c.context_type === "general");

  return (
    <ProviderScroll query={query}>
      {customers && !customers.length ? <NoCustomersNotice /> : null}
      {canStart ? (
        <Button
          title="Message your provider"
          loading={open.isPending}
          onPress={() => open.mutate({ body: { context_type: "general" } }, { onSuccess: (res) => chat(res.data.id) })}
        />
      ) : null}
      <Input placeholder="Search messages and files" value={search} onChangeText={setSearch} />
      {customers?.length ? (
        <Select
          placeholder="Message a customer..."
          value={null}
          options={customers.map((c) => ({ value: c.id, label: c.name }))}
          onChange={(id) => id && open.mutate({ body: { organization_id: id } as never }, { onSuccess: (res) => chat(res.data.id) })}
        />
      ) : null}
      {query.data && !query.data.data.length ? <Text dim>No conversations yet.</Text> : null}
      <View style={{ gap: spacing.sm }}>
        {query.data?.data.map((c) => (
          <Pressable key={c.id} accessibilityRole="button" onPress={() => chat(c.id)}>
            <Card padding={spacing.md} style={{ flexDirection: "row", gap: spacing.sm }}>
              <Avatar name={c.with} size={40} />
              <View style={{ flex: 1 }}>
                <Text semibold numberOfLines={1}>{c.with}</Text>
                <Text size="xs" style={{ color: theme.primary }}>{c.subject}</Text>
                <Text size="sm" dim={!c.unread} semibold={!!c.unread} numberOfLines={1}>{c.preview}</Text>
              </View>
              <View style={{ alignItems: "flex-end", gap: spacing.xs }}>
                <Text size="xs" dim>{formatDateTime(c.last_message_at)}</Text>
                {c.unread ? <Text size="xs" semibold style={{ color: theme.error }}>{c.unread} new</Text> : null}
              </View>
            </Card>
          </Pressable>
        ))}
      </View>
    </ProviderScroll>
  );
}
