/**
 * components/dashboard/shared/invoiceDetails/submitModal.tsx
 * The confirmation before a document is sent to the e-invoicing network.
 * Submitting cannot be undone from the app, so it asks first.
 *
 *   <SubmitModal visible loading onConfirm={…} onClose={…} />
 */
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function SubmitModal({
  visible,
  loading,
  documentName,
  onConfirm,
  onClose,
}: {
  visible: boolean;
  loading: boolean;
  documentName: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const { spacing } = useTheme();
  return (
    <Modal visible={visible} onClose={onClose} variant="center" title="Submit document">
      <View style={{ gap: spacing.lg }}>
        <Text dim>
          Submit {documentName} to the e-invoicing network? Once it is
          submitted you can follow its status here, but it can no longer be
          edited.
        </Text>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Button title="Cancel" variant="outline" disabled={loading} onPress={onClose} />
          </View>
          <View style={{ flex: 1 }}>
            <Button title="Submit" loading={loading} onPress={onConfirm} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
