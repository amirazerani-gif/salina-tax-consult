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
  again,
  onConfirm,
  onClose,
}: {
  visible: boolean;
  loading: boolean;
  documentName: string;
  /** The partner rejected it before: the wording is for submitting a second time. */
  again?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const { spacing } = useTheme();
  return (
    <Modal visible={visible} onClose={onClose} variant="center" title={again ? "Submit again" : "Submit document"}>
      <View style={{ gap: spacing.lg }}>
        <Text dim>
          {again
            ? `Submit ${documentName} to the e-invoicing network again? Do this if the problem was on the partner's side. If the document itself needs correcting, reopen it first.`
            : `Submit ${documentName} to the e-invoicing network? Once it is submitted you can follow its status here, but it can no longer be edited.`}
        </Text>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Button title="Cancel" variant="outline" disabled={loading} onPress={onClose} />
          </View>
          <View style={{ flex: 1 }}>
            <Button title={again ? "Submit again" : "Submit"} loading={loading} onPress={onConfirm} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
