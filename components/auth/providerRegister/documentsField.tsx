/**
 * Supporting documents as rows: the type on the left, the file on the right.
 * There is always at least one row; "Add a document" adds another.
 */
import type { PickedFile } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { controlMetrics, CONTROL_BORDER, useTheme } from "@/theme";
import * as DocumentPicker from "expo-document-picker";
import React from "react";
import { Pressable, View } from "react-native";

export type DocumentRow = { id: number; kind: string; file: PickedFile | null };

export const emptyDocument = (id: number): DocumentRow => ({ id, kind: "license", file: null });

export function DocumentsField({
  value,
  onChange,
  kinds,
  maxMb,
}: {
  value: DocumentRow[];
  onChange: React.Dispatch<React.SetStateAction<DocumentRow[]>>;
  kinds: Record<string, string>;
  maxMb: number;
}) {
  const { theme, spacing, radius } = useTheme();
  const { height } = controlMetrics("md");
  const options = Object.entries(kinds).map(([v, label]) => ({ value: v, label }));
  const update = (id: number, patch: Partial<DocumentRow>) =>
    onChange((rows) => rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  async function pick(id: number) {
    const res = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/jpeg", "image/png"],
      copyToCacheDirectory: true,
    });
    if (res.canceled) return;
    const a = res.assets[0];
    update(id, { file: { uri: a.uri, name: a.name, mimeType: a.mimeType } });
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <Text semibold>Supporting documents</Text>
      <Text size="sm" dim>
        At least one: licence, certificates or ID. PDF, JPG or PNG, up to {maxMb} MB each. Only our
        review team sees them.
      </Text>
      {value.map((row) => (
        <View key={row.id} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Select
              value={row.kind}
              options={options}
              onChange={(k) => k && update(row.id, { kind: k })}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={row.file ? `Change file ${row.file.name}` : "Choose file"}
            onPress={() => void pick(row.id)}
            style={{
              flex: 1,
              height,
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.xs,
              paddingHorizontal: spacing.sm,
              borderRadius: radius.sm,
              borderWidth: CONTROL_BORDER,
              borderColor: theme.borderStrong,
              backgroundColor: theme.surfaceSecondary,
            }}
          >
            <Icon name="document-attach-outline" size={16} color={theme.textSecondary} />
            <Text size="sm" dim={!row.file} numberOfLines={1} ellipsizeMode="middle" style={{ flex: 1 }}>
              {row.file?.name ?? "Choose file"}
            </Text>
          </Pressable>
          {value.length > 1 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Remove document"
              hitSlop={10}
              onPress={() => onChange((rows) => rows.filter((r) => r.id !== row.id))}
            >
              <Icon name="close" size={20} color={theme.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      ))}
      <Button
        title="Add a document"
        leftIcon="add"
        variant="outline"
        onPress={() =>
          onChange((rows) => [...rows, emptyDocument(Math.max(...rows.map((r) => r.id)) + 1)])
        }
      />
    </View>
  );
}
