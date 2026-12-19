/**
 * components/dashboard/shared/invoiceDetails/reopenModal.tsx
 * Asks why a finalised document needs correcting, then reopens it as a draft.
 * The reason is sent with the request and kept in the document's history. A
 * rejected request (a missing reason) shows under the field.
 *
 *   <ReopenModal visible loading error={…} onConfirm={(reason) => …} onClose={…} />
 */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useTheme } from "@/theme";
import React, { useEffect, useState } from "react";
import { View } from "react-native";

export function ReopenModal({
  visible,
  loading,
  error,
  onConfirm,
  onClose,
}: {
  visible: boolean;
  loading: boolean;
  /** Inline error from the server, if the request was rejected. */
  error?: string;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) {
  const { spacing } = useTheme();
  const [reason, setReason] = useState("");

  // Start empty every time it opens.
  useEffect(() => {
    if (visible) setReason("");
  }, [visible]);

  return (
    <Modal visible={visible} onClose={onClose} variant="center" title="Reopen as draft">
      <View style={{ gap: spacing.lg }}>
        <Input
          label="Why does this document need correcting?"
          size="lg"
          value={reason}
          onChangeText={setReason}
          error={error}
          returnKeyType="go"
          onSubmitEditing={() => onConfirm(reason.trim())}
          autoFocus
        />
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Button title="Cancel" variant="outline" disabled={loading} onPress={onClose} />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              title="Reopen as draft"
              loading={loading}
              onPress={() => onConfirm(reason.trim())}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
