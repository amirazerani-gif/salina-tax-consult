/**
 * components/dashboard/shared/confirmModal.tsx
 * A centered "are you sure?" dialog: a title, a message, Cancel and a
 * confirm button. `destructive` paints the confirm button in the error
 * color (removing a member, revoking an invitation).
 *
 *   <ConfirmModal
 *     visible={!!target}
 *     title="Remove member"
 *     message="Adam will lose access to this organization."
 *     confirmLabel="Remove"
 *     destructive
 *     loading={remove.isPending}
 *     onConfirm={…}
 *     onClose={() => setTarget(null)}
 *   />
 */
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel,
  destructive,
  loading,
  onConfirm,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  /** Extra fields shown under the message, such as an optional reason. */
  children?: React.ReactNode;
}) {
  const { theme, spacing } = useTheme();
  return (
    <Modal visible={visible} onClose={onClose} variant="center" title={title}>
      <View style={{ gap: spacing.lg }}>
        <Text>{message}</Text>
        {children}
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Button
              title="Cancel"
              variant="outline"
              disabled={loading}
              onPress={onClose}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              title={confirmLabel}
              loading={loading}
              style={destructive ? { backgroundColor: theme.error } : undefined}
              onPress={onConfirm}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
