/**
 * One bar: attach on the left, the text in the middle, a round send button on
 * the right. The text starts one line high and grows; the buttons stay at the
 * bottom. File limits come from the conversation list's `meta.upload`.
 */
import type { PickedFile } from "@/api/client";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { useConversations, useSendMessage } from "@/hooks/resources/prod/ProviderMessages.r";
import { fontFamilyOf, scaledFont, typography, useTheme } from "@/theme";
import * as DocumentPicker from "expo-document-picker";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, TextInput, View } from "react-native";

const BUTTON = 40;
const MAX_LINES = 6;

export function Composer({ conversation }: { conversation: string }) {
  const { theme, spacing } = useTheme();
  const fontSize = scaledFont("md");
  const lineHeight = Math.round(fontSize * typography.lineHeight);
  // Padding that makes a single line exactly as tall as the buttons.
  const pad = Math.max(0, (BUTTON - lineHeight) / 2);
  const send = useSendMessage(conversation);
  const upload = useConversations().data?.meta.upload;
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<PickedFile[]>([]);

  const canSend = (!!body.trim() || files.length > 0) && !send.isPending;

  async function attach() {
    const res = await DocumentPicker.getDocumentAsync({ multiple: true, copyToCacheDirectory: true });
    if (res.canceled) return;
    const max = (upload?.max_mb ?? 10) * 1024 * 1024;
    const ok = res.assets.filter(
      (a) => (a.size ?? 0) <= max && (!upload || upload.extensions.includes(a.name.split(".").pop()?.toLowerCase() ?? "")),
    );
    if (ok.length < res.assets.length) toast.error("Some files were too large or not an allowed type.");
    setFiles((f) => [...f, ...ok.map((a) => ({ uri: a.uri, name: a.name, mimeType: a.mimeType }))].slice(0, upload?.max_files ?? 5));
  }

  return (
    <View style={{ gap: spacing.xs, paddingHorizontal: spacing.md, paddingTop: spacing.sm }}>
      {files.map((f) => (
        <Pressable key={f.uri} accessibilityLabel={`Remove ${f.name}`} onPress={() => setFiles((all) => all.filter((x) => x.uri !== f.uri))} style={{ flexDirection: "row", gap: spacing.xs, alignItems: "center" }}>
          <Icon name="close-circle" size={18} color={theme.textSecondary} />
          <Text size="xs" numberOfLines={1} style={{ flex: 1 }}>{f.name}</Text>
        </Pressable>
      ))}
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-end",
          padding: 4,
          borderRadius: BUTTON / 2 + 4,
          borderWidth: 1,
          borderColor: theme.borderStrong,
          backgroundColor: theme.surface,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Attach files"
          onPress={() => void attach()}
          style={{ width: BUTTON, height: BUTTON, alignItems: "center", justifyContent: "center" }}
        >
          <Icon name="attach" size={24} color={theme.textSecondary} />
        </Pressable>
        <TextInput
          multiline
          value={body}
          onChangeText={setBody}
          placeholder="Write a message..."
          placeholderTextColor={theme.textSecondary}
          accessibilityLabel="Message"
          style={{
            flex: 1,
            minHeight: BUTTON,
            maxHeight: lineHeight * MAX_LINES + pad * 2,
            paddingTop: pad,
            paddingBottom: pad,
            paddingHorizontal: spacing.xs,
            fontFamily: fontFamilyOf(),
            fontSize,
            lineHeight,
            color: theme.textPrimary,
            includeFontPadding: false,
            textAlignVertical: "center",
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send"
          accessibilityState={{ disabled: !canSend }}
          disabled={!canSend}
          onPress={() => send.mutate({ body: body.trim(), files }, { onSuccess: () => { setBody(""); setFiles([]); } })}
          style={{
            width: BUTTON,
            height: BUTTON,
            borderRadius: BUTTON / 2,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: theme.primary,
            opacity: canSend || send.isPending ? 1 : 0.4,
          }}
        >
          {send.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Icon name="paper-plane" size={18} color="#fff" />
          )}
        </Pressable>
      </View>
    </View>
  );
}
